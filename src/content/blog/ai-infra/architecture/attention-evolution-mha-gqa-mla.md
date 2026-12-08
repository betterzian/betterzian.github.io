---
title: "从 MHA、GQA 到 DeepSeek MLA：用算术强度与矩阵吸收打破 KV Cache 墙"
date: 2026-12-08
description: "从 Decode Attention 的算术强度公式出发，深入拆解 GQA 的底层投影与零拷贝复用、DeepSeek MLA 矩阵吸收与 Decoupled RoPE 推导，并用 lab01 实测数据讲透为何 MLA 倒逼出 DP Attention + EP。"
category: "AI Infra"
subcategory: "模型架构与注意力"
series: "AI Infra 学习笔记"
lang: "zh"
tags:
  - "AI Infra"
  - "GQA"
  - "DeepSeek MLA"
  - "KV Cache"
  - "Matrix Absorption"
  - "DP Attention"
---

> **一句话速览**：在 LLM 的 Decode 阶段，线性层的算术强度可以靠增大 Batch 线性拉高，但 Attention 层的算术强度被死死钉在 $\text{AI}_{\text{attn, decode}} = 2g / b_{\text{kv}}$（与 Batch 无关！）。从 **MHA ($g=1$) → GQA ($g=4$) → DeepSeek MLA ($g=128$)** 的全部演进，本质上都是在围绕“缩小每 Token KV 存储字节”与“放大单份 KV 被 Query 复用的倍数 $g$”做文章。

---

## 一、为什么 Decode Attention 永远卡死在显存带宽墙？

在 Decode（逐 Token 自回归生成）阶段，GPU 每生成一步要做两件截然不同的搬运：

1. **搬权重（线性层）**：所有并发请求共享同一套权重矩阵。Batch 从 1 增大到 64，权重依然只需从 HBM 读 1 遍，因此线性层算术强度 $\text{AI}_{\text{linear}} = 2B / b_w$ 随 Batch 线性上升。
2. **搬 KV Cache（注意力层）**：每个用户的历史聊天记录各不相同，**KV Cache 无法跨请求复用**！Batch 开到 1000，就得老老实实搬 1000 份 KV。

于是，每从显存读入 1 个 KV 元素（占 $b_{\text{kv}}$ 字节），最多只能被当前请求里共享它的 $g = n_q / n_{\text{kv}}$ 个 Query Head 拿去做一次乘加（2 FLOPs），因此 Decode Attention 的算术强度**与 Batch Size 完全无关**：

$$
\text{AI}_{\text{attn, decode}} = \frac{2g}{b_{\text{kv}}}
$$

代入真实数字（H100 BF16 有效 Roofline 拐点高达 **~211 FLOPs/Byte**）：

| 注意力架构 | Query 头数 $n_q$ | KV 头数 $n_{\text{kv}}$ | 复用倍数 $g$ | BF16 ($b_{\text{kv}}=2$) 算术强度 | 单 Token KV（32 层, $d_{\text{head}}=128$） |
| --- | ---: | ---: | ---: | ---: | ---: |
| **MHA（如 Llama-1）** | 32 | 32 | 1 | **1.0 FLOPs/Byte** | 512 KB |
| **GQA 4:1（如 Llama-3-8B）** | 32 | 8 | 4 | **4.0 FLOPs/Byte** | 128 KB（省 75%） |
| **DeepSeek MLA（671B, FP8）** | 128 | 共享 512+64 潜向量 | 逻辑等效 **128** | 远高于 GQA | **34.3 KB**（61 层竟不到 8B 的 1/3！） |

> **真实冲击（来自 `lab01` 实测）**：哪怕 Llama-3-8B 已经用了 GQA 4:1，在单卡 H100（4K 上下文、Batch=32）上，**KV 读取依然吃掉了整张卡 51.7% 的总显存带宽**，而且 Batch 刚到 **97** 显存就直接 OOM——算力还没爬到拐点，显存容量与带宽就已经双双撞墙！

---

## 二、GQA 深度解惑：三个最容易卡住的底层细节

### 1. 拆成多头共享 KV，会不会出现“Q 在前 128 维查，K 却在后 128 维”的错位？

**绝对不会**，原因有二：

1. **先看全局再投影，而非硬切原始输入**：无论是 $Q_0$ 还是 $K_0$，都是用完整输入 $X \in \mathbb{R}^{S \times 4096}$ 乘以各自的投影矩阵 $W_{Q,0}, W_{K,0} \in \mathbb{R}^{4096 \times 128}$ 得到的。无论语义特征藏在 $X$ 的第 1 维还是第 4096 维，每个头都能完整看到。
2. **绑定关系写死 + 反向传播强迫“对暗号”**：在 4:1 GQA 里，架构强制规定 $Q_0, Q_1, Q_2, Q_3$ 只和 $K_0$ 做点积。随机初始化时它们确实各说各话，但反向传播的梯度会同时更新 $W_{Q,0\dots 3}$ 和 $W_{K,0}$，逼着 $W_{K,0}$ 把这 4 个头关心的特征编码到同一套 128 维暗号里。

**GQA 真正的代价**：不是错位，而是“容量变挤”——原来 128 维的 $K_0$ 只服务 1 个 Query 头，现在要同时满足 4 个 Query 头的查询需求。实验表明标准 MHA 的 KV 头存在大量冗余，4:1 共享几乎不掉精度，却直接砍掉 **75%** 的 KV 显存与读带宽。

### 2. “把 K 复制 4 份拼成 `[S, 4096]`”和 GQA 是一回事吗？

这完全取决于**复制完之后拆不拆头**：

- **情况 A：复制成 `[32, S, 128]` 后，32 个头各自独立算 Softmax**
  - **数学上 100% 等价于 GQA！** 实际上，HuggingFace Transformers 的参考代码就是用 `repeat_kv` 把 `[8, S, 128]` 复制 4 份再做矩阵乘。
  - **工程区别**：在真正的推理引擎（FlashAttention / vLLM）里，显存（HBM）中**只存 1 份** `[8, S, 128]`，计算时通过下标映射让 4 个 Q 头直接读同一块物理内存——既享受了 32 张独立注意力表，又省下 75% 显存与带宽。
- **情况 B：拼成 `[S, 4096]` 不拆头，直接做一次大点积**
  - 这会退化为**单头注意力**！32 个头的分数被强行加成一个标量只过 1 次 Softmax：
    $$\text{Score} = (Q_0 \cdot K_0 + Q_1 \cdot K_0 + \dots + Q_{31} \cdot K_7)$$
    彻底丧失了多头“各看各的视角”的表达能力。

> **顺便纠偏一个细节**：标准 MHA 中 32 个头并不是让 $q_0$ 和 $k_{128}$ 交叉相乘，而是“截断求和位置、每 128 维独立结算一次 Softmax”；到了 GQA 中，Head 1 的 $q_{128\dots 255}$ 确实会去乘复用的 $k_{0\dots 127}$，但目的纯粹是复用同一份 KV 省显存，跨维特征混合早在投影矩阵 $W_Q, W_K$ 里就完成了。

### 3. 既然公式是 $\text{Softmax}(Q K^T / \sqrt{d}) V$，能不能把 $K$ 和 $V$ 提前乘在一起存成 $K^T V / \sqrt{d}$ 省一半显存？

**不能！** 核心拦路虎是 $K$ 和 $V$ 中间夹着一个**非线性的 Softmax**，矩阵乘法结合律在这里失效：

$$
\text{Softmax}\!\left(\frac{Q K^T}{\sqrt{d}}\right) V \neq Q \cdot \left(\frac{K^T V}{\sqrt{d}}\right)
$$

必须先用新 Token 的 $Q$ 和历史每个 $K$ 算出相关性，经过 Softmax 归一化成概率分布（压低无关词、拉高关键槽位），之后才能加权求和 $V$。

- 如果强行去掉 Softmax 先算 $K^T V$，模型就变成了 **Linear Attention（线性注意力）**，已经改变了标准 Transformer 的数学定义。
- 如果只是把 $1/\sqrt{d}$ 提前除进 $K$ 里存起来，虽可省一次标量缩放，但 $K$ 的元素个数没变，**显存一字节都省不了**。
- 真正能把 $K$ 和 $V$ “合二为一”存成一份的，正是下面要讲的 **DeepSeek MLA**——不把 $K, V$ 相乘，而是把它们联合压缩进同一个低维潜向量 $c^{KV}$。

---

## 三、DeepSeek MLA 与“矩阵吸收”四步完整推导

**矩阵吸收（Matrix Absorption）** 的数学本质极其优雅：利用**纯线性矩阵乘法的结合律 $(AB)C = A(BC)$**，把原本作用在历史 $S$ 个 Token 上的“解压矩阵”，挪到当前仅 1 个新 Token 的 $Q$ 和输出矩阵 $W^O$ 上去乘！

以 [DeepSeek-V3](https://arxiv.org/abs/2412.19437) 真实超参为例：$d = 7168,\; n_q = 128,\; d_{\text{head}} = 128,\; d_c = 512,\; d_R = 64$。

### Step 1：低秩联合压缩（显存里只存极小的 $c_t^{KV}$）

输入隐状态 $h_t \in \mathbb{R}^{7168}$ 经过降维矩阵 $W^{DKV} \in \mathbb{R}^{7168 \times 512}$，压缩成一个仅 512 维的潜向量：

$$
c_t^{KV} = h_t W^{DKV} \in \mathbb{R}^{512}
$$

KV Cache 里**只存 $c_t^{KV}$**（外加 64 维 RoPE 旁路）。若按传统方式解压回完整 $K, V$，需要乘两个升维矩阵 $W^{UK}, W^{UV} \in \mathbb{R}^{512 \times 16384}$：

$$
K = c^{KV} W^{UK}, \qquad V = c^{KV} W^{UV}
$$

先算一笔震撼的**静态权重 + 动态 KV 双账本**（对比单头 128 维的标准 MHA）：

| 对比维度 | 标准 MHA（128 头 × 128 维） | DeepSeek MLA（潜向量 512 维 + 64 RoPE） | 压缩倍率 |
| --- | --- | --- | --- |
| **静态权重（$W_K$ 参数量）** | $7168 \times 16384 \approx 1.17\text{ 亿}$ | $7168 \times 512 + 512 \times 16384 \approx 0.12\text{ 亿}$ | **小了近 10 倍** |
| **动态 KV Cache（每 Token 元素数）** | $2 \times 128 \times 128 = 32{,}768$ | $512 + 64 = 576$ | **小了近 57 倍！** |

### Step 2：吸收 $W^{UK}$ —— 不解压 $K$ 直接算 $Q K^T$

把 $K = c^{KV} W^{UK}$ 代入注意力分数公式，**加括号改变计算顺序**：

$$
\text{Score} = Q K^T = Q \left(c^{KV} W^{UK}\right)^T = \underbrace{\left(Q (W^{UK})^T\right)}_{Q_{\text{absorbed}}} (c^{KV})^T
$$

- **原来（先算右边）**：要把历史全部 $S$ 个 Token 的 $c^{KV}$ 解压成庞大的 $K$，显存读写与算力跟 $S$ 成正比。
- **吸收后（先算左边）**：Decode 阶段新生成的 $Q$ **只有 1 个 Token**！直接把 $(W^{UK})^T$ 乘到 $Q$ 上（甚至推理前直接在权重层合并进 $W^Q$），得到 512 维的 $Q_{\text{absorbed}}$，直接和显存里没解压的 512 维 $c^{KV}$ 做点积——**全程零解压 $K$！**

### Step 3：吸收 $W^{UV}$ —— 不解压 $V$ 直接算 $P V W^O$

拿到注意力概率 $P = \text{Softmax}(\text{Score}/\sqrt{d})$ 后，同样用结合律挪动括号：

$$
\text{Output} = (P V) W^O = \left(P c^{KV} W^{UV}\right) W^O = \underbrace{\left(P c^{KV}\right)}_{\text{先坍缩为 1 个 512 维向量}} \cdot \underbrace{\left(W^{UV} W^O\right)}_{\text{合并投影矩阵}}
$$

先用概率 $P$ 对历史 $S$ 个未解压的 512 维 $c^{KV}$ 加权求和，瞬间坍缩为 **1 个** 512 维向量，最后只对这 1 个向量乘一次合并矩阵——**全程零解压 $V$！**

### Step 4：破解 RoPE 绊脚石 —— Decoupled RoPE（解耦旋转位置编码）

如果直接给 $Q, K$ 乘位置旋转矩阵 $R_t, R_i$，公式变成：

$$
Q_t R_t \left(c_i^{KV} W^{UK} R_i\right)^T = Q_t \underbrace{R_t R_i^T}_{\text{随位置变化，卡死了吸收！}} (W^{UK})^T (c_i^{KV})^T
$$

因为矩阵乘法不满足交换律，$R_t R_i^T$ 死死卡在 $Q_t$ 和 $(W^{UK})^T$ 中间，导致吸收彻底失败！

**DeepSeek 的神来之笔（Decoupled RoPE）**：
- 主干的 **512 维 $c^{KV}$ 完全不加 RoPE**，保证 $W^{UK}$ 吸收畅通无阻；
- 额外开一条极窄旁路：每个 Token 单独存一个 **64 维共享向量 $k^R$**（全部 128 个头共用这 1 份），专门施加 RoPE 计算位置相关性；最后把“语义点积（512 维）+ 位置点积（64 维）”直接相加！

```text
新 Token Q_t ──┬── 语义支路 (无RoPE, 吸收W_UK) ──(512维)──▶ 与历史 c_KV (512维) 点积 ──┐
               │                                                                      ├── 相加 ──▶ Softmax
               └── 位置支路 (施加RoPE)        ──( 64维)──▶ 与历史 k_R  ( 64维) 点积 ──┘
```

---

## 四、四个硬核追问：吃透 MLA 的数学与工程边界

### 追问 1：为什么 MLA 在 Prefill 阶段反而不用“矩阵吸收”，而是老老实实解压算？

**一句话：矩阵吸收是用“4 倍的 Attention 点积算力”，换“省掉 KV 解压与显存带宽”。**

看核心点积维度对比（$n_q = 128, d_{\text{head}} = 128, d_c = 512$）：
- **老实解压算（Prefill 采用）**：花 $O(S)$ 算力解压出 $K, V$，后面最昂贵的 $O(S^2)$ 注意力矩阵乘在 **128 维**上算（带 RoPE 为 192 维）。
- **矩阵吸收算（Decode 采用）**：把 $W^{UK}$ 吸收进 $Q$ 后，每个 $Q$ 头从 128 维膨胀到 **512 维**（为了对齐 $c^{KV}$），导致 $Q K^T$ 和 $P c^{KV}$ 的点积维度直接翻 **4 倍**！

结合 Roofline 模型立判高下：
- **Decode（重度 Memory-BW Bound）**：Tensor Core 本来就在摸鱼，算力翻 4 倍几乎不增加耗时，却省掉了海量 KV 解压与访存——**血赚**。
- **Prefill（重度 Compute Bound）**：Tensor Core 已经满载，若 $O(S^2)$ 算力再翻 4 倍，TTFT 直接爆炸——**血亏**，所以 Prefill 老实解压。

### 追问 2：MLA 和直接砍单头维度 $d_{\text{head}}$ 有什么区别？

如果想达到同等 KV 压缩率（128 个头总共只存 512 维），直接砍单头维度的话，**每个头只剩 $512 / 128 = 4$ 维**！

用**图书馆类比**一眼看懂本质差距：
- **直接砍 $d_{\text{head}}$（每头 4 维，硬隔离）**：给 128 个人每人只发 **4 本**私藏书且不许互借——每人等效投影矩阵 $[d, 4]$ 秩最多为 4，语义空间极窄，表达能力直接崩盘。
- **MLA（共享 512 维潜空间 + 各头独立升维到 128 维）**：建一座 **512 本书的公共图书馆**，128 个人共享藏书，但每人凭专属投影矩阵 $W_i^{UK} \in \mathbb{R}^{512 \times 128}$ 提取自己的 **128 维深度笔记**！
  - 单头等效矩阵 $W_{\text{eff},i} = W^{DKV} W_i^{UK} \in \mathbb{R}^{d \times 128}$，由于 $512 \ge 128$，**单个头依然满秩 128**，只是 128 个头的全局总秩被共享约束在 512 以内。

### 追问 3：能否多串几个线性矩阵，或者对 $W^{DKV}$ 继续做二次低秩分解来更省空间？

**不行，数学上毫无收益：**
1. **多串矩阵纯属浪费**：因为 $W^{DKV}$ 和 $W^{UK}$ 之间不能加非线性激活（加了就无法矩阵吸收），任意多个线性矩阵连乘 $A \cdot B \cdot C \cdot D = M$，表达力只由最窄的瓶颈秩 $r$ 决定，“一降一升”两个矩阵已是最小解。
2. **二次分解只会撞上信息瓶颈**：把 $W^{DKV} \in \mathbb{R}^{7168 \times 512}$ 再拆成 $[7168, r] \times [r, 512]$：
   - 若 $r \ge 512$：总参数量反而**变大**；
   - 若 $r < 512$（如 $r=128$）：整条链路的信息瓶颈瞬间被卡死在 128，后面存 512 维纯属浪费，不如直接把 $d_c$ 设为 128——而压得太窄（如 64 维），128 个头的 K 和 V 挤在一起互相覆盖，模型立刻掉点。512 是实验卡出的黄金甜点位。

### 追问 4：$W^{DKV}$ 如何保证有效满秩？是训出来的还是后期拆的？

- **DeepSeek 的做法（端到端从零预训练）**：在连续浮点空间，随机初始化矩阵的代数秩天然为 512；更重要的是**有效秩（Effective Rank）**——要把原本 32,768 维的 K/V 信息塞进区区 512 维管子里并压低 Loss，反向传播会自动把这 512 维塞得满满当当，再配合潜向量后的 **RMSNorm** 稳住数值分布、防止维度塌缩。
- **后期拆分路线（如开源社区 TransMLA）**：把已有 Llama 模型的 $[W_K, W_V]$ 横向拼接后做 **SVD 奇异值分解**（截断保留前 512 个奇异值），把 $U\Sigma$ 当 $W^{DKV}$、$V^T$ 切分作 $W^{UK}, W^{UV}$。工程可行，但截断奇异值会掉精度，需要额外数十 B Token 继续预训练把精度救回来。

---

## 五、集群实测算账：为何 MLA 倒逼出「DP Attention + EP」？

MLA 把 671B DeepSeek-V3 的单 Token 逻辑 KV 压到了惊人的 **34.3 KB**（8K 序列单请求仅 **0.288 GB**），但如果你把它直接丢进常规 **TP=16（16 卡张量并行）** 部署，会撞上一堵极其反直觉的墙！

直接运行 `labs/lab01_roofline_kv_calculator.py` 对比两组配置（DeepSeek-V3 671B FP8，16×H100 80GB SXM，SeqLen=8192，Batch=64）：

```bash
# 常规 TP=16（每张卡被迫存一份完整的 MLA 压缩潜向量）
python3 labs/lab01_roofline_kv_calculator.py \
  --model deepseek-v3 --gpu h100-sxm --tp 16 --seq-len 8192 --batch 64 \
  --weight-bytes 1.0 --kv-bytes 1.0 --kv-layout tp

# DeepSeek 生产架构：DP Attention + EP（每条请求仅存在所属 1 张卡上）
python3 labs/lab01_roofline_kv_calculator.py \
  --model deepseek-v3 --gpu h100-sxm --tp 16 --seq-len 8192 --batch 64 \
  --weight-bytes 1.0 --kv-bytes 1.0 --kv-layout dp-attn
```

### 实测账本对比（16×H100 80GB，85% 可用即单卡 68.0 GB）

先看**单卡剩余 KV 空间**：671B FP8 权重均分到 16 卡，每卡权重占 $671 / 16 = 41.94\text{ GB}$，每卡留给 KV Cache 的净空间仅剩 $68.0 - 41.94 = \mathbf{26.06\text{ GB}}$。

| 对比指标 | 常规 TP=16（全员复制 KV） | DP-Attn + EP（按请求分片 KV） | 变化与原因 |
| --- | ---: | ---: | --- |
| **单条请求在集群存几份 KV** | **16 份**（每卡 1 份完整 0.288 GB） | **1 份**（仅落在所属卡） | MLA 512 维潜向量无头维，TP 无法切分 |
| **单卡均摊 KV / 请求 (@ 8K)** | 0.288 GB | **0.018 GB** | 64 请求均分 16 卡，每卡只管 4 条（缩小 16×） |
| **Batch=64 全集群总 KV** | **294.74 GB** ($64 \times 0.288 \times 16$) | **18.42 GB** ($64 \times 0.288 \times 1$) | 彻底消灭 15 倍冗余副本 |
| **显存上限最大并发 Batch** | **90**（$\lfloor 26.06/0.288 \rfloor$，91 即 OOM！） | **1,448**（16 卡容量叠加） | **放大 16 倍！** |
| **Decode KV 读带宽占比** | **30.5%** | **2.7%** | 避免 16 卡同时重复读 16 份 KV |
| **稳态单步时延** | 25.74 ms/token | **18.37 ms/token** | 延迟降低 28.6% |
| **估算集群总 Decode 吞吐** | 2,486.5 tok/s | **3,483.0 tok/s** | 吞吐提升 40.1% |

### 为什么不是整网直接做 DP，而必须是「前一半 DP + 后一半 EP」？

如果整网做 16 路纯 DP，每张卡必须放一套完整的 671B 权重（671 GB），单卡 80 GB 根本装不下。所以 DeepSeek 的生产集群把网络优雅地劈成两段：

1. **Attention 层走 DP（Data Parallelism）**：16 张卡像 16 个独立 Worker 各自接管 1/16 的请求，彻底消灭 MLA 潜向量的跨卡副本膨胀；
2. **MoE FFN 层走 EP（Expert Parallelism）**：671B 里绝大部分参数都在路由专家里，依然均分到 16 张卡上（每卡权重仍是 41.94 GB），算完 Attention 后通过高速互联（NVLink/IB）做 All-to-All 把 Token 路由到目标专家卡上计算再收回——同时吃满 **MLA 显存红利** 与 **MoE 大 Batch 权重复用**！

---

## 自查清单（面试高频追问）

1. **为何 Decode Attention 的算术强度不随 Batch 增大而提高？** 因为不同请求的 KV 无法共享，$\text{AI}_{\text{attn, decode}} = 2g / b_{\text{kv}}$ 只取决于每组共享同一份 KV 的 Query 头数 $g$ 和精度 $b_{\text{kv}}$。
2. **MLA 矩阵吸收最怕什么，怎么解决的？** 最怕 RoPE 旋转矩阵卡在 $Q$ 和 $(W^{UK})^T$ 之间破坏结合律；DeepSeek 用 Decoupled RoPE 把 512 维语义支路与 64 维位置支路拆开解决。
3. **为什么 Prefill 不用矩阵吸收？** 吸收后点积维度从 128 扩成 512，Compute-Bound 阶段 $O(S^2)$ 算力暴涨 4 倍得不偿失。
4. **为什么 DeepSeek-V3 16 卡 TP 部署最大并发只有 90（甚至低于单卡 Llama-3-8B 的 96）？** 三个叠加因素：① 671B 权重吃掉单卡 41.94 GB 只剩 26.06 GB；② 上下文 8K 是 4K 的 2 倍；③ MLA 无法按头切分，TP=16 下每张卡都得存全量 0.288 GB 副本。切到 **DP Attention + EP** 即可解锁 16 倍容量上限。
