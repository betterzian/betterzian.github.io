---
title: "LLM 推理调度演进全图：从 Static Padding、Chunked Prefill 到 PD 分离与端侧异构"
date: 2026-12-08
description: "梳理 LLM 推理批处理从 Static Batching、Orca、Ragged Tensor + PagedAttention、Chunked Prefill 到 PD 分离的四代演进，结合 lab02 仿真器实测数据、四大前沿痛点，并外扩至手机端侧 UMA 异构推理。"
category: "AI Infra"
subcategory: "推理调度与系统架构"
series: "AI Infra 学习笔记"
lang: "zh"
tags:
  - "Chunked Prefill"
  - "PD分离"
  - "PagedAttention"
  - "Ragged Tensor"
  - "端侧推理"
---

> **一句话速览**：LLM 推理调度演进史，本质上是一部不断用第一性原理消灭 **算力空转（Padding）→ 队头阻塞 → 显存碎片 → Prefill 阻塞 Decode（SLA 干扰）→ 并行策略冲突** 的进化史。把视角从云端拉到手机端侧，同样这套 Prefill/Decode 物理矛盾也会因为 **UMA 统一内存** 与 **3–5 W 功耗墙** 演化出截然不同的异构调度架构。

---

## 一、第 0 代：早期 Static Padding 模式的三大致命硬伤

在早期 PyTorch / HuggingFace `transformers` 的静态批处理时代，矩阵库只吃形状完全规整的三维张量（Dense Tensor）。

### 直观例子：3 条长短不一的请求同时到达
- 请求 A：2048 个 Token（生成 500 字）
- 请求 B：512 个 Token（生成 120 字）
- 请求 C：100 个 Token（生成 10 字）

系统强行把它们捆成一个 Batch 时，会产生**三重灾难**：
1. **算力空转（Padding 浪费）**：以最长的 A 为准，给 B 补 1536 个 `<PAD>`，给 C 补 1948 个 `<PAD>`，拼成 `[3, 2048, d]`。尽管 Attention Mask 把 `<PAD>` 的分数置 $-\infty$ 保证语义不污染，但 **QKV 投影和 FFN 线性层依然实打实地算了几千个 `<PAD>`**，超过一半算力在算垃圾！
2. **木桶效应（队头阻塞）**：请求 C 吐完 10 个字早就结束了，但必须占着坑位干等请求 A 吐完 500 个字，整个 Batch 才能一起释放。
3. **显存黑洞（连续预分配）**：无法预知最终输出长度，只能按 `max_len = 4096` 给每条请求划出一整块连续显存，真实显存利用率仅 **20% ~ 40%**。

---

## 二、第 1–2 代跃迁：Continuous Batching + Ragged Tensor + PagedAttention

### 1. Continuous Batching（Orca, OSDI'22）：消除木桶效应
把调度粒度从**请求级**细化到**迭代级（Iteration-Level / Token-Level）**：每生成 1 个 Token 就检查一次队列——只要请求 C 吐出 `<EOS>`，立刻释放它的槽位，下一步马上把排队中的新请求 D 塞进来顶替。

### 2. Ragged Tensor + FlashAttention `varlen`：彻底消灭 Padding 补零
现代引擎（vLLM、SGLang、TensorRT-LLM）彻底抛弃 `[B, L_max, d]` 三维张量，改用**首尾拼接拍平（Remove Padding / Ragged Tensor）**：

还是上面 3 条请求（2048、512、100 Token）：

```text
线性层视角 (QKV 投影 / FFN)：每个 Token 独立计算，彻底拍平成二维稠密矩阵！
  输入形状: [2660, d]   (每行就是 1 个真实 Token，2660 = 2048 + 512 + 100，零 Padding！)

Attention 层视角：绝不能让不同请求互相看见 —— 附带极小的边界偏移数组 cu_seqlens：
  cu_seqlens = [0, 2048, 2560, 2660]
               ├── 请求 A: 行 0..2047
               ├── 请求 B: 行 2048..2559
               └── 请求 C: 行 2560..2659
  FlashAttention varlen 读到 cu_seqlens 后，各自独立做因果注意力，算完写入各自的 KV Block！
```

### 3. PagedAttention（vLLM, SOSP'23）：消灭显存黑洞
借用操作系统的虚拟内存分页思想，把 KV Cache 切分成固定大小的小页（Block，例如每块存 16 个 Token），按需领用、物理显存上无需连续，逻辑上靠 Block Table 映射——直接把显存利用率从不足 40% 拉升到 **95% 以上**，单卡最大并发 Batch 暴涨！

---

## 三、第 3 代：Chunked Prefill（Sarathi-Serve）——化解 SLA 干扰的“搭便车”艺术

### 1. 为什么混跑未切块 Prefill 会造成严重的 SLA 干扰？（具体数字例）

设单卡线性层的 Roofline 转折点为 $B^* \approx 148$：
- **只跑 48 个 Decode 请求**：总 Token 数 $48 \ll 148$，处于带宽受限区，整批耗时就是读一遍权重的时间（约 **20 ms**）。这 48 个用户每 20 ms 流畅蹦出一个字。
- **突然塞进 1 条 2000-token 的长 Prefill**：总 Token 数瞬间跳到 $48 + 2000 = \mathbf{2048 \gg 148}$，这一步立刻坠入极度**算力受限区**，整批矩阵乘耗时暴涨到 **~150 ms**！

**这就是 Generation Stall（生成卡顿 / SLA 干扰）**：那 48 个原本每 20 ms 流畅看字的 Decode 用户，全都被这 1 个新来的长文档请求硬生生卡住 150 ms！

### 2. Chunked Prefill 如何把 Roofline 互补玩到极致？

Decode 极度吃带宽（算力闲置），Prefill 极度吃算力（带宽轻松）——**Sarathi-Serve 让 Prefill 切块“搭 Decode 的便车（Piggybacking）”**：

- 设定单步总 Token 预算（例如 **512 Token**）：
  1. 先保底给当前活跃的 **64 个 Decode 请求**分配 64 行；
  2. 剩余 $512 - 64 = \mathbf{448}$ 行额度，从新来的 4096-token 长请求里切出前 **448 个 Token** 填进来；
  3. 线性层看到的只是一个 `[512, d]` 的普通二维矩阵——**64 个 Decode 与 448 个 Prefill 共用同一遍模型权重读取**！白嫖了闲置算力拉满吞吐，又把单步最大延迟死死锁在平稳红线内！

- **切块大小（Chunk Size）的双刃剑权衡**：
  - 切得太小（如 64）→ 长 Prefill 被拆成几十步，**TTFT 变慢**，且后续每一块算 Attention 时都要**重复从 HBM 读取前面所有块已算好的 KV**，额外访存飙升；
  - 切得太大（如 2048）→ 再次把 Decode 卡顿拉爆！

### 3. `lab02` 离散事件仿真验证

直接运行本仓库 Day 1 的调度仿真器（200 请求，QPS=10.0，统一并发上限 `MaxBatch=64`，`ChunkBudget=512`）：

```bash
python3 labs/lab02_mini_scheduler_sim.py --num-requests 200 --qps 10.0 --max-batch 64 --chunk-size 512
```

| 调度策略 | TTFT P50 / P99 (ms) | **TBT P50 / P99 (ms)** *(逐 Token 真实卡顿)* | TPOT P50 / P99 (ms) *(请求均值口径)* | 平均端到端耗时 (ms) | 总吞吐 (tok/s) |
| --- | ---: | ---: | ---: | ---: | ---: |
| **1. Static (cap=64)** | 2112.4 / **3543.1** | 9.4 / 9.9 | 9.4 / 9.8 | 3092.8 | 1014.5 |
| **2. Prefill-First (vLLM-v0)** | 24.2 / 203.6 | 8.9 / **130.8** | 12.8 / 22.2 | 1511.7 | 1091.5 |
| **3. Orca (Mixed Unchunked)** | 24.0 / 208.0 | 8.8 / **109.5** | 11.6 / 20.1 | 1359.9 | 1092.8 |
| **4. Sarathi (Chunk=512)** | 30.0 / 216.2 | 8.8 / **17.2** | 10.2 / 13.8 | **1179.2** | 1097.1 |
| **5. SJF + Chunk=512** | 28.1 / 223.7 | 8.8 / **17.2** | 10.2 / 13.8 | **1177.1** | 1098.8 |

> **一定要看清 `TBT P99` vs `TPOT P99` 的口径陷阱！**  
> 在 Prefill-First 和 Orca 下，按请求先求平均再取分位的 `TPOT P99` 只有 20~22 ms，看起来“似乎还行”；但逐相邻 Token 统计的 **`TBT P99` 已经飙到了 109.5 ~ 130.8 ms**（用户肉眼可见严重卡顿！）。开启 **Chunk=512** 后，在几乎不牺牲 TTFT 的前提下，直接把 **TBT P99 压回了 17.2 ms（降幅 84% ~ 87%！）**；平均端到端延迟方面，表中 **SJF + Chunk=512** 最低（1,177.1 ms），与 **Sarathi**（1,179.2 ms）仅差 2.1 ms、两者非常接近（这一差值本身不足以推断统计显著性）。

---

## 四、第 4 代前沿：PD 分离、并行策略解耦与四大未解痛点

当集群扩大到多机多卡，Chunked Prefill 依然逃不过“切太小伤 TTFT、切太大伤 TBT”的零和博弈，于是工业界迈出了 **PD 分离（Prefill-Decode Disaggregation，如 DistServe、Splitwise、Mooncake、DeepSeek 推理集群）**。

### 1. 异构硬件配对只是收益的一半——哪怕全是 H100 也必须做 PD 分离！

很多人以为 PD 分离只是“用算力强显存小的卡跑 P，用显存大带宽高的卡跑 D”。其实哪怕集群清一色都是 H100，PD 分离还有两大核心软件收益：
1. **物理隔离 SLA**：长文本 Prefill 彻底不再干扰流畅输出的 Decode；
2. **并行策略彻底解耦（DP vs TP vs EP）**：

| 并行策略 | 切分方式与通信 | 最适合哪个阶段？ | 原因 |
| --- | --- | --- | --- |
| **DP（纯数据并行）** | 每卡存完整权重，各算不同请求，**卡间零通信** | **Prefill 节点**（或配合小 TP） | Prefill 1~2 条长请求就能打满算力，用 DP 省掉跨卡同步把算力利用率拉满 |
| **TP（张量并行）** | 切碎同层权重矩阵，多卡协作算同一批请求，每层需 **All-Reduce** | **稠密模型 Decode 节点** | Decode 吃 HBM 带宽，4 卡并行读各 1/4 权重等效带宽翻 4 倍，直接压低单步延迟 |
| **EP（专家并行，MoE 专属）** | 路由专家分散在几十张卡上，需 **All-to-All** | **MoE 模型 Decode 节点**（常配 DP-Attn） | 每个 Token 仅激活极少数专家（如 256 选 8），大范围 EP 才能在全局攒出大 Batch 喂饱每个专家 |

### 2. PD 分离远没做到头！当前工业界与学术界死磕的 4 大前沿痛点

PD 分离把“算力/带宽冲突”转移到了**网络、弹性调度与更细粒度硬件分裂**上：

1. **痛点一：P/D 配比写死导致的昼夜潮汐浪费 → 动态角色热切换**
   - 白天跑文档/Agent（输入极长输出短）：P 节点排大队、D 节点闲发呆；晚上或深度推理模型（如 R1 狂吐几千字 CoT）：D 节点爆满、P 节点空转。如何在秒/毫秒级把空闲 P 实例无缝热切换为 D 实例（**不重新从磁盘加载几十 GB 权重、不打断在途请求**）仍是调度硬骨头。
2. **痛点二：超长上下文跨机传 KV 打爆网卡 → 以 KV 为中心的分层缓存池（Mooncake）**
   - 128K 上下文单条请求 KV 高达数十 GB，跨机传输不仅打满 RDMA 带宽还拖垮 TTFT。前沿方案（如 Mooncake、LMCache）将全集群空闲的 **CPU DRAM 与 SSD** 池化为全局 KV 缓存池，多轮/Agent 命中前缀直接跳过 Prefill，并用异步流水线掩盖传输。
3. **痛点三：Decode 内部依然“算力/带宽割裂” → AF 分离（Attention-FFN Disaggregation）**
   - 在超大规模 MoE 的 Decode 内部，Attention 层吃 **HBM 带宽/容量**，FFN/MoE 层吃 **矩阵算力**。更细粒度的 **AF 分离**（如 MegaScale-Infer）把 Attention 和 FFN 再拆到不同 GPU 组上各自配最优卡型与 Batch。
4. **痛点四：长链路带来的容错与尾延迟尖刺 → 层间流水线异步传 KV**
   - 请求链路变长（路由 → P → 网络传 KV → D），一旦网络抖动或 D 显存拒收就会触发重算。工程上正转向**拥塞感知路由 + 算完一层就异步发一层 KV（Layer-wise Transfer）**与细粒度失败降级。

---

## 五、视野外扩：手机端侧 AI 的“异构 PD 分离”与四大物理墙

把视角从云端机房切到手机端侧，会出现一个极其有趣的对照：

### 1. 手机上有没有 PD 分离？—— UMA 零拷贝异构协同！

手机是单用户、并发基本为 1，没有多租户 SLA 干扰，但同样存在“Prefill 吃算力、Decode 吃带宽”的物理矛盾，因此诞生了 **NPU + GPU/CPU 异构 PD 协同**：
- **Prefill 交给 NPU**（如骁龙 Hexagon / Apple Neural Engine）：专为低精度（INT8/INT4）稠密矩阵乘设计，峰值算力和每瓦能效比远超 CPU/GPU，压低 TTFT 且不易发烫；
- **Decode 交给 GPU 或大核 CPU（或 NPU 协同）**：Batch=1 极度受限内存带宽且包含动态控制与采样，GPU/CPU 调度更灵活、启动开销小。

> **端侧与云端最本质的物理差异：UMA（统一内存架构）！**  
> 手机的 CPU、GPU、NPU 共享同一块 LPDDR 物理内存！因此端侧做“NPU 算 Prefill + GPU/CPU 算 Decode”**几乎不需要跨网络拷贝 KV Cache（零拷贝）**；它的核心目标不是堆双倍带宽，而是在**功耗、发热与延迟**之间找到甜点。

### 2. 端侧推理现状与四大硬核物理/生态墙

- **当前落地水准**：12–16 GB 旗舰机（LPDDR5X 带宽 60–80 GB/s）上，4-bit 量化（W4A16/W4A8）的 **3B–8B 稠密模型**或小激活 MoE 已达 **10–30 tok/s**（人类阅读速度），并向端侧多模态（VLM）与“系统级常驻小底座 + 多 LoRA 适配器 + 端云协同”演进。
- **四大待破之墙**：
  1. **容量与带宽双锁死**：后台 App 吃掉大半内存，留给 AI 安全常驻的预算仅 **2–4 GB**（超限切后台就被杀导致冷启动数秒）；LPDDR 带宽（几十 GB/s）比云端 HBM 低近两个数量级，还要和屏幕渲染共享。
  2. **功耗墙与热降频（时间衰减难题）**：被动散热持续 TDP 仅 **3–5 W**，长文档 Prefill 或多轮 Agent 跑 1~2 分钟即撞温度墙触发 **Thermal Throttling**，生成速度断崖式腰斩。
  3. **NPU 碎片化与静态图枷锁**：高通 / 联发科 / 苹果 / 华为各成一派，且 NPU 强依赖静态 Shape 与低精度整数；动态增长的 KV、MoE 路由或精度敏感归一化极易触发算子回退（Fallback）到 CPU/GPU 引发同步开销。
  4. **长上下文 Prefill 阻塞与 KV 膨胀**：4K–8K 上下文在端侧 TTFT 动辄数秒至十几秒，同时迅速挤爆常驻内存预算。

---

## 自查清单（30 秒串通调度全景）

1. **Ragged Tensor 在线性层和注意力层分别怎么处理变长 Batch？** 线性层拍平成 `[Total_Tokens, d]` 一次稠密 GEMM；Attention 层靠 `cu_seqlens` 边界数组交给 FlashAttention `varlen` 互不串台。
2. **为什么 Chunked Prefill 能把 TBT P99 从 130.8 ms 压到 17.2 ms？** 把长 Prefill 按 Token 预算切块“搭便车”混进 Decode 批，共用同一遍权重读取，既填满闲置算力又锁死单步延迟上限。
3. **同构 H100 集群为什么也要做 PD 分离？** ① 物理消除 P 对 D 的 SLA 干扰；② 解耦冲突的最优并行策略（P 偏爱 DP/小 TP，D 偏爱 TP 或 MoE 大范围 EP）。
4. **手机端侧做异构 PD 协同，和云端最大的物理区别是什么？** 手机是 UMA 统一内存，零拷贝免去了云端最痛的跨机 KV 网络传输，主要博弈的是 3–5 W 功耗墙与热降频。
