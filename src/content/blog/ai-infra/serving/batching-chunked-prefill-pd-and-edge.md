---
title: "LLM 推理调度演进全图：从 Static Padding、Chunked Prefill 到 PD 分离与端侧异构"
date: 2026-12-08
description: "梳理 LLM 推理批处理从 Static Batching、Orca、Ragged Tensor + PagedAttention、Chunked Prefill 到 PD 分离的四代演进，结合 lab02 离散事件仿真验证数据、四大前沿痛点，并外扩至手机端侧 UMA 异构推理。"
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

> **一句话速览**：LLM 推理调度演进史，本质上是一部不断用第一性原理消灭 **算力空转（Padding）→ 队头阻塞 → 显存碎片 → Prefill 阻塞 Decode（SLA 干扰）→ 并行策略冲突** 的进化史。将视角从云端机房延伸至手机端侧，同一对 Prefill/Decode 物理矛盾也会在 **UMA 统一内存** 与 **3–5 W 功耗墙** 下演化出截然不同的异构协同架构。

---

## 一、第 0 代：早期 Static Padding 模式的三大致命硬伤

在早期 PyTorch / HuggingFace `transformers` 的静态批处理时代，矩阵库只接受形状完全规整的三维张量（Dense Tensor）。

### 直观算例：3 条长短不一的请求同时到达
- 请求 A：2048 个 Token（生成 500 字）
- 请求 B：512 个 Token（生成 120 字）
- 请求 C：100 个 Token（生成 10 字）

强行将它们捆成一个 Batch 会触发**三重浪费**：
1. **算力空转（Padding 浪费）**：以最长的 A 为准，给 B 补 1536 个 `<PAD>`、给 C 补 1948 个 `<PAD>` 拼成 `[3, 2048, d]`。虽由 Attention Mask 将 `<PAD>` 分数置 $-\infty$ 保证语义不被污染，但 **QKV 投影与 FFN 线性层仍实打实算了数千个无效 Token**，超过一半算力白白空转。
2. **木桶效应（队头阻塞）**：请求 C 吐完 10 字早已结束，却必须占着坑位干等请求 A 吐完 500 字才能整批释放。
3. **显存黑洞（连续预分配）**：无法预知最终输出长度，只能按 `max_len = 4096` 预划整块连续显存，真实显存利用率仅 **20% ~ 40%**。

---

## 二、第 1–2 代跃迁：Continuous Batching + Ragged Tensor + PagedAttention

### 1. Continuous Batching（Orca, OSDI'22）：消除木桶效应
将调度粒度从**请求级**细化到**迭代级（Iteration-Level / Token-Level）**：每生成 1 个 Token 即检查队列——请求 C 吐出 `<EOS>` 后立即释放槽位，下一步马上接入排队中的新请求 D。

### 2. Ragged Tensor + FlashAttention `varlen`：彻底消灭 Padding 补零
现代引擎（vLLM、SGLang、TensorRT-LLM）彻底抛弃 `[B, L_max, d]` 三维张量，改用**首尾拼接拍平（Remove Padding / Ragged Tensor）**。仍以上述 3 条请求（2048、512、100 Token）为例：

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
借用操作系统虚拟内存分页思想，将 KV Cache 切分为固定大小的小页（Block，如每块 16 个 Token），按需领用、物理显存无需连续、逻辑上经 Block Table 映射——直接把显存利用率从不足 40% 拉升至 **95% 以上**，大幅拉高单卡最大并发 Batch。

---

## 三、第 3 代：Chunked Prefill（Sarathi-Serve）——化解 SLA 干扰的“搭便车”艺术

### 1. 未切块混跑引发的 Generation Stall（SLA 干扰算例）

设单卡线性层的 [Roofline 转折点](../../performance/roofline-capacity-and-latency-accounting/) 为 $B^* \approx 148$：
- **只跑 48 个 Decode 请求**：总 Token 数 $48 \ll 148$，处于带宽受限区，整批耗时等于读一遍权重时间（约 **20 ms**），48 名用户每 20 ms 流畅看到一个新字。
- **突然塞进 1 条 2000-token 的未切块 Prefill**：总 Token 数跃升至 $48 + 2000 = \mathbf{2048 \gg 148}$，瞬间坠入重度**算力受限区**，整批矩阵乘耗时飙至 **~150 ms**。

这就是 **Generation Stall（生成卡顿 / SLA 干扰）**：原本每 20 ms 流畅吐字的 48 名 Decode 用户，全被 1 条新来的长文档请求硬生生卡住 150 ms。

### 2. Chunked Prefill 的 Roofline 互补与切块大小权衡

Decode 极度吃带宽（算力闲置），Prefill 极度吃算力（带宽宽松）——**Sarathi-Serve 让切块后的 Prefill“搭 Decode 的便车（Piggybacking）”**：

- 设定单步总 Token 预算（例如 **512 Token**）：
  1. 先保底给当前活跃的 **64 个 Decode 请求**分配 64 行；
  2. 剩余 $512 - 64 = \mathbf{448}$ 行额度，从新到达的 4096-token 长请求中切出前 **448 个 Token** 填入；
  3. 线性层看到的只是一个 `[512, d]` 二维矩阵——**64 个 Decode 与 448 个 Prefill 共用同一遍权重读取**，既白嫖闲置算力拉满吞吐，又将单步最大延迟锁在平稳红线内。

- **切块大小（Chunk Size）的双刃剑权衡**：
  - 切得太小（如 64）→ 长 Prefill 被拆为数十步，**TTFT 变慢**，且后续每块算 Attention 时都要**重复从 HBM 读取前面所有块已算好的 KV**，额外访存飙升；
  - 切得太大（如 2048）→ 再次把 Decode 卡顿拉爆。

### 3. `lab02` 离散事件仿真验证

通过离散事件调度仿真器 `lab02_mini_scheduler_sim.py`（200 请求，QPS=10.0，统一并发上限 `MaxBatch=64`，`ChunkBudget=512`）对比五种调度策略：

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

> **反直觉辨析：`TBT P99` vs `TPOT P99` 的口径陷阱**
> 在 Prefill-First 与 Orca 下，按请求先求均值再取分位的 `TPOT P99` 仅 20–22 ms，看似平稳；但逐相邻 Token 统计的 **`TBT P99` 已飙至 109.5–130.8 ms**（用户肉眼可见明显卡顿）。开启 **Chunk=512** 后，在几乎不牺牲 TTFT 的前提下将 **TBT P99 压回 17.2 ms（降幅 84%–87%）**。平均端到端延迟方面，表中 **SJF + Chunk=512**（1,177.1 ms）与 **Sarathi**（1,179.2 ms）仅差 2.1 ms、两者非常接近（单凭该差值不足以推断统计显著性）。

---

## 四、第 4 代前沿：PD 分离、并行策略解耦与四大未解痛点

当集群扩展至多机多卡，Chunked Prefill 仍绕不开“切太小伤 TTFT、切太大伤 TBT”的零和博弈，工业界由此演进至 **PD 分离（Prefill-Decode Disaggregation，如 DistServe、Splitwise、Mooncake、DeepSeek 推理集群）**。

### 1. 同构集群同样需要 PD 分离：SLA 隔离与并行策略解耦

异构硬件配对只是 PD 分离的收益之一；即便整个集群清一色部署 H100，PD 分离仍带来两项核心软件红利：
1. **物理隔离 SLA**：长文本 Prefill 彻底不再干扰流畅输出的 Decode；
2. **并行策略彻底解耦（DP vs TP vs EP）**：

| 并行策略 | 切分方式与通信 | 最适合哪个阶段？ | 原因 |
| --- | --- | --- | --- |
| **DP（纯数据并行）** | 每卡存完整权重，各算不同请求，**卡间零通信** | **Prefill 节点**（或配合小 TP） | Prefill 1–2 条长请求即可打满算力，用 DP 省掉跨卡同步拉满算力利用率 |
| **TP（张量并行）** | 切碎同层权重矩阵，多卡协作算同一批请求，每层需 **All-Reduce** | **稠密模型 Decode 节点** | Decode 吃 HBM 带宽，4 卡并行各读 1/4 权重等效带宽翻 4 倍，直接压低单步延迟 |
| **EP（专家并行，MoE 专属）** | 路由专家分散在数十张卡上，需 **All-to-All** | **MoE 模型 Decode 节点**（常配 [DP-Attn](../../architecture/attention-evolution-mha-gqa-mla/)） | 每 Token 仅激活极少数专家（如 256 选 8），大范围 EP 才能在全局凑足大 Batch 喂饱各专家 |

### 2. PD 分离的四大前沿未解痛点

PD 分离将“算力/带宽冲突”转移到了**网络传输、弹性角色调度与更细粒度组件解耦**上：

1. **痛点一：固定 P/D 配比遭遇昼夜潮汐浪费 → 动态角色热切换**
   - 文档/Agent 负载（长输入短输出）下 P 节点排长队、D 节点空闲；推理模型（狂吐长 CoT）下 D 节点爆满、P 节点空转。如何在秒/毫秒级将空闲 P 实例热切换为 D 实例（**不重读数十 GB 权重、不打断在途请求**）仍是调度硬骨头。
2. **痛点二：超长上下文跨机传 KV 打爆网卡 → 以 KV 为中心的分层缓存池（Mooncake）**
   - 128K 上下文单请求 KV 达数十 GB，跨机传输既挤爆 RDMA 带宽又拖慢 TTFT。前沿方案（Mooncake、LMCache）将全集群空闲的 **CPU DRAM 与 SSD** 池化为全局 KV 缓存池，命中前缀直接跳过 Prefill，并用异步流水线掩盖传输。
3. **痛点三：Decode 内部依然“算力/带宽割裂” → AF 分离（Attention-FFN Disaggregation）**
   - 超大规模 MoE Decode 内部，Attention 吃 **HBM 带宽/容量**，MoE/FFN 吃 **矩阵算力**。更细粒度的 **AF 分离**（如 MegaScale-Infer）将 Attention 与 FFN 再拆到不同 GPU 组上各自配最优卡型与 Batch。
4. **痛点四：长链路容错与尾延迟尖刺 → 层间流水线异步传 KV**
   - 请求链路拉长（路由 → P → 网络传 KV → D），一旦网络抖动或 D 显存拒收易触发重算。工程上正转向**拥塞感知路由 + 算完一层异步发一层 KV（Layer-wise Transfer）**与细粒度失败降级。

---

## 五、视野外扩：手机端侧 AI 的“异构 PD 协同”与四大物理墙

### 1. 手机端侧的异构 PD 协同：NPU/GPU 分工与 UMA 零拷贝

手机面向单用户、并发通常为 1，没有多租户 SLA 干扰，但同样面临“Prefill 吃算力、Decode 吃带宽”的物理矛盾，由此演化出 **NPU + GPU/CPU 异构 PD 协同**（关于端侧压缩、剪枝与边云协同的系统综述见 [On-Device Language Models: A Comprehensive Review](../../../on-device-language-models/)）：
- **Prefill 交给 NPU**（如骁龙 Hexagon / Apple Neural Engine）：专为低精度（INT8/INT4）稠密矩阵乘打造，峰值算力与每瓦能效比远超 CPU/GPU，压低 TTFT 且不易发烫；
- **Decode 交给 GPU 或大核 CPU（或 NPU 协同）**：Batch=1 高度受限内存带宽且含动态控制与采样，GPU/CPU 调度更灵活、启动开销小。

> **端侧与云端最本质的物理差异：UMA（统一内存架构）**
> 手机 CPU、GPU、NPU 共享同一块 LPDDR 物理内存，因此“NPU 算 Prefill + GPU/CPU 算 Decode”**几乎无需跨网络拷贝 KV Cache（零拷贝）**；核心博弈目标不再是跨机带宽，而是**功耗、发热与延迟**的三角平衡。

### 2. 端侧推理现状与四大硬核物理/生态墙

- **当前落地水准**：12–16 GB 旗舰机（LPDDR5X 带宽 60–80 GB/s）上，4-bit 量化（W4A16/W4A8）的 **3B–8B 稠密模型**或小激活 MoE 已达 **10–30 tok/s**（人类阅读速度），并向端侧多模态（VLM）与“系统级常驻小底座 + 多 LoRA 适配器 + 端云协同”演进。
- **四大待破之墙**：
  1. **容量与带宽双锁死**：后台 App 占用大量内存，留给 AI 安全常驻的预算仅 **2–4 GB**（超限易被后台查杀导致冷启动数秒）；LPDDR 带宽（几十 GB/s）较云端 HBM 低近两个数量级且需与屏幕渲染共享。
  2. **功耗墙与热降频**：被动散热持续 TDP 仅 **3–5 W**，长文档 Prefill 或多轮 Agent 跑 1–2 分钟即撞温度墙触发 **Thermal Throttling**，生成速度腰斩。
  3. **NPU 碎片化与静态图枷锁**：各芯片厂商工具链割裂，且 NPU 强依赖静态 Shape 与低精度整数；动态增长的 KV、MoE 路由或精度敏感归一化极易触发算子回退（Fallback）至 CPU/GPU 引发同步开销。
  4. **长上下文 Prefill 阻塞与 KV 膨胀**：4K–8K 上下文在端侧 TTFT 动辄数秒至十几秒，并迅速挤爆常驻内存预算。

---

## 自查清单（半年后回看 30 秒激活记忆）

1. **Ragged Tensor 在线性层和注意力层分别如何处理变长 Batch？** 线性层拍平成 `[Total_Tokens, d]` 一次稠密 GEMM；Attention 层靠 `cu_seqlens` 边界数组交给 FlashAttention `varlen` 隔离计算。
2. **为什么 Chunked Prefill 能把 TBT P99 从 130.8 ms 压到 17.2 ms？** 将长 Prefill 按 Token 预算切块“搭便车”混入 Decode 批，共用同一遍权重读取，既填满闲置算力又锁死单步延迟上限。
3. **同构 H100 集群为什么也要做 PD 分离？** ① 物理消除 P 对 D 的 SLA 干扰；② 解耦冲突的最优并行策略（P 偏爱 DP/小 TP，D 偏爱 TP 或 MoE 大范围 EP）。
4. **手机端侧做异构 PD 协同，与云端最大的物理区别是什么？** 手机采用 UMA 统一内存，零拷贝免除了云端最痛的跨机 KV 网络传输，核心博弈转向 3–5 W 功耗墙与热降频。
