---
title: "残差流拓宽革新：4 路 mHC、Sinkhorn 流形约束与 Single-Pass 流式融合"
date: 2026-12-09
description: "从零拆解 DeepSeek V4/V4.1 的 4 路流形约束超连接（mHC）与 Single-Pass Mega-mHC：附 4×2 手算数字例、555 GFLOPs 动态投影账本、Birkhoff 双随机定理、GPU 寄存器流式融合原理与 26d→18d→10d HBM 访存账，并横向对比 Kimi K3 AttnRes。"
category: "AI Infra"
subcategory: "模型架构与注意力"
series: "AI Infra 学习笔记"
lang: "zh"
tags:
  - "mHC"
  - "Single-Pass"
  - "Sinkhorn"
  - "AttnRes"
  - "残差连接"
  - "算子融合"
---

> **一句话速览**：4 路 mHC（Manifold-Constrained Hyper-Connections）绝非将昂贵的 Attention 与 FFN 独立计算 4 遍，而是**将子层外传递信息的残差通道从 1 车道拓宽为 4 车道、重型子层依然只算 1 遍**，借此将“信息通道宽度”与“子层算力宽度”解耦。配合 **Sinkhorn 迭代**将混合矩阵投影到**乘法封闭的双随机流形**以稳住百层训练；在 DeepSeek V4.1 Flash 中，更通过把入口系数 $h^{\text{pre}}$ **延迟一个子层（1-step lookahead）**打破全局归约屏障，实现真正的 **Single-Pass 寄存器流式融合**，将单子层激活 HBM 流量从 $18d$ 压至物理极限 **$10d$**。

---

## 一、核心直觉：4 路残差拓宽的是通道，重型子层依然只算 1 遍

理解 4 路 mHC 时，需先廓清两个常见直觉误区：
- **误区 1**：“保持 4 路”并非把每一路各自独立送进 Attention 和 FFN 算 4 遍——**最耗算力的子层 $f_\ell(\cdot)$ 永远只吃 1 条 $d$ 维向量、只算 1 遍**。
- **误区 2**：“Sinkhorn 归一化”并非对 4 路相加后的特征向量做归一化——**它是对那个小小的 $4 \times 4$ 混合系数矩阵 $H_\ell^{\text{res}}$ 做双随机约束归一化**。

用“草稿纸 / 车道”类比即可一眼看清结构差异：
- **普通残差（单车道）**：每个 Token 在层间仅携带 1 条 4096 维向量 $x_\ell \in \mathbb{R}^{1 \times 4096}$，每层持续覆写叠加 $x_{\ell+1} = x_\ell + f_\ell(x_\ell)$，浅层词法、中层指代与深层逻辑挤在同一通道内。
- **4 路 mHC（四车道）**：每个 Token 维护 4 条并行传递的 4096 维向量，打包为 $X_\ell \in \mathbb{R}^{4 \times 4096}$：
  $$X_\ell = \begin{bmatrix} x_\ell^{(1)} \\ x_\ell^{(2)} \\ x_\ell^{(3)} \\ x_\ell^{(4)} \end{bmatrix} \in \mathbb{R}^{4 \times 4096}$$
  进子层前将 4 路加权汇成 1 路计算，出子层后将旧 4 路按 $4 \times 4$ 矩阵混匀、再把这 1 份子层输出按权写回 4 路；走完全部 43 层进入 LM Head 前，再汇回 1 条 4096 维向量。

---

## 二、完整数学公式、动态系数生成与 $4 \times 2$ 手算算例

### 1. mHC 单子层三步总公式

单个 Token 经过第 $\ell$ 个子层（Attention 或 MoE）时严格执行三步：

1. **进子层前（4 路汇成 1 路，子层只算 1 遍）**：用入口非负权重 $h_\ell^{\text{pre}} = [\alpha_1, \alpha_2, \alpha_3, \alpha_4] \in \mathbb{R}^{1 \times 4}$ 汇合为 1 条向量：
   $$u_\ell = h_\ell^{\text{pre}} X_\ell = \sum_{k=1}^{4} \alpha_k x_\ell^{(k)} \in \mathbb{R}^{1 \times d}, \qquad y_\ell = f_\ell(u_\ell) \in \mathbb{R}^{1 \times d}$$
2. **出子层后（4 路旧状态互混 + 子层输出写回 4 路）**：
   $$X_{\ell+1} = \underbrace{H_\ell^{\text{res}} X_\ell}_{\text{4 路旧状态按 } 4\times 4 \text{ 矩阵混匀}} + \underbrace{h_\ell^{\text{post}} y_\ell}_{\text{1 份结果按权写回 4 路}}$$
   合写为总公式：
   $$X_{\ell+1} = H_\ell^{\text{res}} X_\ell + h_\ell^{\text{post}} f_\ell\!\left(h_\ell^{\text{pre}} X_\ell\right)$$

### 2. 混合系数的动态生成机制与在线 Sinkhorn 迭代

> **反直觉辨析：为何不能在推理前将 Sinkhorn 离线算好写死？**
> 若 $h_\ell^{\text{pre}}, h_\ell^{\text{post}}, H_\ell^{\text{res}}$ 是静态模型权重，离线预计算确实零开销。但在 mHC 中，这三个系数是**每个 Token 根据自身当前 4 路状态现场动态投影生成的（动态投影 + 静态偏置）**；权重中实际存储的是投影矩阵 $\varphi_\ell$ 与偏置 $b_\ell$。若砍掉动态投影仅留静态偏置，所有 Token 被迫走固定混合比例，表达能力会明显缩水。

具体计算分三步：
1. **拍平归一化**：将 $X_\ell \in \mathbb{R}^{4 \times d}$ 拍平为 $\mathbb{R}^{1 \times 4d}$ 经 RMSNorm 得 $\tilde{x}_\ell$；
2. **动态投影 + 静态偏置（产出 $4 + 4 + 16 = 24$ 个原始系数）**：
   $$\tilde{h}_\ell^{\text{pre}} = \alpha_\ell^{\text{pre}} (\tilde{x}_\ell \varphi_\ell^{\text{pre}}) + b_\ell^{\text{pre}}, \quad \tilde{h}_\ell^{\text{post}} = \alpha_\ell^{\text{post}} (\tilde{x}_\ell \varphi_\ell^{\text{post}}) + b_\ell^{\text{post}}, \quad \tilde{H}_\ell^{\text{res}} = \alpha_\ell^{\text{res}} \operatorname{mat}(\tilde{x}_\ell \varphi_\ell^{\text{res}}) + b_\ell^{\text{res}}$$
3. **在线 Sinkhorn-Knopp 迭代（默认 ~20 步）**：对 $\tilde{H}_\ell^{\text{res}}$ 逐元素取 $\exp$ 确保严格为正，再交替按行、按列归一化，压成**双随机矩阵（行和 $=1$、列和 $=1$、元素非负）**：
   $$H_\ell^{\text{res}} = \operatorname{Sinkhorn}\!\left(\exp(\tilde{H}_\ell^{\text{res}})\right)$$

> **定量复算验证（DeepSeek V4-Flash, 8K 输入）**
> 以 43 层 $\times$ 2 子层 $= 86$ 子层、$4 \times 4096 = 16{,}384$ 维投出 24 个系数核算，mHC 动态投影的矩阵计算量为：
> $$8192\text{ tokens} \times 86\text{ 子层} \times 2 \times 16{,}384 \times 24 = 554.05\text{ GFLOPs} \approx \mathbf{555\text{ GFLOPs}}$$
> 配套的约 **149 GFLOPs** 非矩阵运算，即 8192 个 Token 在 86 个子层中在线执行 RMSNorm、$\exp$ 与 Sinkhorn 迭代的总和。

### 3. 手算 $4 \times 2$ 迷你算例（每车道简化为 2 维）

设某 Token 当前的 4 条车道状态为：

$$
X_\ell = \begin{bmatrix} 10 & 0 \\ 0 & 10 \\ 2 & 2 \\ 4 & 0 \end{bmatrix}
\begin{array}{l} \leftarrow \text{第 1 路} \\ \leftarrow \text{第 2 路} \\ \leftarrow \text{第 3 路} \\ \leftarrow \text{第 4 路} \end{array}
$$

1. **汇合进子层（只算 1 遍）**：设 $h^{\text{pre}} = [0.5, 0.5, 0, 0]$（仅读第 1、2 路）：
   $$u_\ell = 0.5[10, 0] + 0.5[0, 10] = [5, 5] \xrightarrow{f_\ell(\cdot)\text{ 只跑 1 遍}} y_\ell = [2, 4]$$
2. **4 路旧状态经双随机矩阵 $H^{\text{res}}$ 互混**（每行之和、每列之和均为 1）：
   $$H^{\text{res}} = \begin{bmatrix} 0.8 & 0.2 & 0 & 0 \\ 0.2 & 0.8 & 0 & 0 \\ 0 & 0 & 0.5 & 0.5 \\ 0 & 0 & 0.5 & 0.5 \end{bmatrix} \implies H^{\text{res}} X_\ell = \begin{bmatrix} 8 & 2 \\ 2 & 8 \\ 3 & 1 \\ 3 & 1 \end{bmatrix}$$
3. **将 1 份输出 $y_\ell = [2, 4]$ 按 $h^{\text{post}} = [1, 0, 0.5, 0]^T$ 写回 4 路**：
   $$X_{\ell+1} = \begin{bmatrix} 8 & 2 \\ 2 & 8 \\ 3 & 1 \\ 3 & 1 \end{bmatrix} + \begin{bmatrix} 1 \\ 0 \\ 0.5 \\ 0 \end{bmatrix} [2, 4] = \begin{bmatrix} 10 & 6 \\ 2 & 8 \\ 4 & 3 \\ 3 & 1 \end{bmatrix}$$

重型子层 $f_\ell$ 全程仅执行 **1 遍**，便完成了“按需选车道读入 $\to$ 车道间守恒混匀 $\to$ 按需选车道写回”的精细跨层路由。

---

## 三、理论底座：mHC 背后的算力经济学与 Birkhoff 双随机流形

4 路 mHC 并非经验魔改，而是建立在**算力经济学**与**双随机矩阵流形**两条严密支点上：

1. **算力经济学（解耦通道宽度与子层宽度）**：
   - 标准 Transformer 中，隐藏维度 $d$ 同时绑死了“层间残差通道宽度”与“Attention / FFN 矩阵宽度”。直接将 $d$ 扩宽 4 倍（$4096 \to 16384$）会导致矩阵参数与 FLOPs 按平方暴涨 **$4^2 = 16$ 倍**。
   - mHC 将两者彻底解耦：层间通道扩宽 4 倍（$4 \times 4096$），而最耗算力的主干子层维持在 4096 维，以极小拓扑代价开辟新的扩容维度。
2. **数学底座（Sinkhorn 投影至 Birkhoff 多面体）**：
   - 无约束超连接（HC）在百亿千亿规模下易发散崩盘——标准残差能稳定堆叠百层仰仗**恒等映射（Identity Mapping）**，而无约束 $4 \times 4$ 矩阵连乘几十层特征值会指数级爆炸或塌缩。
   - Sinkhorn 将 $H_\ell^{\text{res}}$ 约束在**双随机矩阵流形（Birkhoff 多面体）**上，同时满足两条核心性质：
     - **非扩张性与各路总和守恒**：行和 $= 1$（新车道为严格凸组合，幅值不爆炸）；列和 $= 1$（混合前后四路特征总和与均值严格守恒，防止某一路整体被无限放大或清零）。需注意，**双随机约束并不保证各路信息均可逆恢复**——例如全 $1/4$ 矩阵会将四路压为同一均值、抹平路间差异（上文 $4\times 2$ 算例中 $H^{\text{res}}$ 第 3、4 行相同，已将第 3、4 路合并为 `[3, 1]`）；
     - **乘法封闭性**：**任意多个双随机矩阵连乘，结果仍为双随机矩阵。** 无论堆叠 40 层还是 100 层，理论上的跨深度复合变换 $\prod H_\ell^{\text{res}}$ 自动保持非扩张与均值守恒（注：工程中有限次 Sinkhorn 迭代，如默认 20 步，近似满足双随机约束）。
3. **工程甜点（为何选 4 路）**：2 路跨层自由度偏窄，8 路会使残差读写与流水线通信翻倍；DeepSeek 实测 4 路配合算子融合可将大规模训练额外耗时控制在 **~6.7%**，处于最佳性价比区间。

---

## 四、从 Two-Pass 死锁到 Single-Pass Mega-mHC：GPU 寄存器流式融合解剖

DeepSeek V4.1 Flash 将 mHC 升级为 **Single-Pass mHC**。其核心改动并非令 $h^{\text{post}} = h^{\text{pre}}$，而是调整 **$h^{\text{pre}}$ 的计算时机**——与 [MoE 跨层预取](../moe-execution-routing-and-prefetching/) 中的 **1-step lookahead（延迟 / 提前一个子层）** 思想一脉相承。

### 1. 原版 mHC 的访存死锁：全局归约屏障导致反复读写 HBM

瓶颈不在“算系数”，而在**“算系数”与“乘系数”之间横亘着一道全局归约屏障**：
- 计算 $h_{\ell+1}^{\text{pre}}$ 必须扫完全张新状态 $X_{\ell+1}$ 的全部 $4 \times d$（如 20,480）个元素做 RMSNorm 与点积求和；
- 扫第 1 遍时 $h_{\ell+1}^{\text{pre}}$ 尚未算完，无法顺手乘出 $u_{\ell+1}$；等扫完 $d$ 列系数出炉时，此前路过寄存器的数据早已滑出（寄存器装不下整张矩阵），被迫先将 $X_{\ell+1}$ 写回 HBM，再重读一遍。

### 2. Single-Pass 破局：延迟一个子层与第 $j$ 列的寄存器生命周期

Single-Pass mHC 让第 $\ell+1$ 层不再等待更新后的 $X_{\ell+1}$ 现算入口系数，而是**直接沿用上一轮（基于旧状态 $X_\ell$）已算好、常驻片上的 $h_{\ell+1}^{\text{pre}}$**。

数据依赖解开后，在子层 $\ell$ 结束与子层 $\ell+1$ 开始的交界处，融合内核 **Mega-mHC** 让 GPU 线程并行按列载入寄存器，单遍扫完三件事：

```text
线程从 HBM 一次抓入第 j 列的 5 个数：旧残差 X_ℓ[:, j] (4个) + 子层输出 y_ℓ[j] (1个)
把这 5 个数留在寄存器里，一口气连干三件事：
  ├─ 1. 算新残差并写回：用已就绪的 H_ℓ^res, h_ℓ^post 算出 X_{ℓ+1}[:, j] (4个) ──▶ 写回 HBM
  ├─ 2. 顺手算下层输入：趁这 4 个新数仍在寄存器，直接乘已就绪的 h_{ℓ+1}^pre 得 u_{ℓ+1}[j] ──▶ 写回 HBM
  └─ 3. 顺手攒下轮系数：把这 4 个新数的平方和与投影点积累加到片上累加器（无需等其他列）
干完即换下一批列！全部 d 列扫完一遍 ──▶ HBM 刚好只读 1 遍，且下轮系数同步出炉！
```

这正是 GPU 底层 **流式算子融合（Single-Pass Streaming Fusion）** 的共通内核（与 [算子融合与 CUDA Graph](../../runtime/gpu-bottlenecks-fusion-and-cuda-graph/) 及 FlashAttention 一致）：通过改写计算顺序，让数据进一次寄存器就把所有能做的工作全部收尾。

### 3. 三档 HBM 激活访存账本：从 $26d$、$18d$ 到物理下界 $10d$

设残差状态 $X$ 占 $nd$，子层输入 $u$ 与输出 $y$ 各占 $d$（24 个标量系数极小略去），按各内核实际 HBM 读写量逐项核算：

1. **完全不融合（4 内核拆分）**：
   - 内核 1（算系数）：读 $X_\ell$ $\implies nd$
   - 内核 2（乘 pre）：读 $X_\ell$，写 $u_\ell$ $\implies nd + d$
   - 内核 3（乘 res）：读 $X_\ell$，写中间矩阵 $Z_\ell = H_\ell^{\text{res}} X_\ell$ $\implies 2nd$
   - 内核 4（加 post 读写）：从 HBM 重读 $Z_\ell$ 和 $y_\ell$，加上 $h_\ell^{\text{post}} y_\ell$ 写回 $X_{\ell+1}$ $\implies 2nd + d$
   - **合计**：$(6n + 2)d$
2. **原版 mHC 常规 3 内核（融合 res + post，跳过中间矩阵 $Z_\ell$）**：
   - 内核 1（算系数 $nd$）+ 内核 2（乘 pre $nd + d$）+ 内核 3（res+post 融合读 $X_\ell, y_\ell$ 写 $X_{\ell+1}$：$2nd + d$）
   - **合计**：$(4n + 2)d$
3. **Single-Pass Mega-mHC（1 个流式融合内核）**：
   - 仅读 1 遍 $X_\ell, y_\ell$：$(n + 1)d$；仅写 1 遍 $X_{\ell+1}, u_{\ell+1}$：$(n + 1)d$
   - **合计**：**$(2n + 2)d$（触及每输入读 1 次、每输出写 1 次的物理下界）**

代入 $n = 4$ 路对比：

| 实现方式 | 单子层交界 HBM 激活流量公式 | $n = 4$ 时的流量 | 相对物理下界倍数 |
| --- | --- | ---: | ---: |
| 完全不融合（4 内核） | $(6n + 2)d$ | **$26d$** | 2.6× |
| 原版 mHC（3 内核，已融 res+post） | $(4n + 2)d$ | **$18d$** | 1.8× |
| **Single-Pass Mega-mHC（1 内核）** | **$(2n + 2)d$** | **$10d$** | **1.0×（物理极限）** |

---

## 五、横向对比：mHC（横向拓宽）vs Kimi K3 AttnRes（纵向回看）

将 mHC 与 **Kimi K3 的 AttnRes（注意力残差连接）** 并排对照，两类残差演进的显存与算力取舍一目了然：

| 机制 | 跨层信息流方式 | AI Infra 显存与算力代价 |
| --- | --- | --- |
| **普通残差** | 单车道逐层累加 | 临时激活 1 份，几乎零额外开销 |
| **mHC（DeepSeek V4/V4.1）** | **横向拓宽**：4 路并行车道，每层用 $4 \times 4$ 双随机矩阵混匀 | 临时残差状态涨 4×；多出动态投影（555 GFLOPs）与 Sinkhorn 迭代（149 GFLOPs）；Single-Pass 可把激活 HBM 流量压至 $10d$ |
| **AttnRes（Kimi K3）** | **纵向回看**：仍为单车道推进，但保留前面若干浅层块输出，当前层按深度维注意力加权聚合 | 须将历史浅层块输出持续留在显存中，直至深层全部消费完毕才可释放 |

> **生命周期红线：mHC 与 AttnRes 均为临时激活，不随上下文跨步累积**
> 无论是 mHC 的 4 路状态还是 AttnRes 留存的浅层块输出，都只属于**单次前向执行期间的临时激活（Temporary Activation）**——本步前向结束即释放，**不会像 KV Cache 那样跨数百步 Decode 驻留显存并随上下文长度线性膨胀**。

---

## 自查清单（半年后回看 30 秒激活记忆）

1. **4 路 mHC 会让 Attention 和 FFN 算力翻 4 倍吗？** 不会，重型子层仍只吃 1 条 $d$ 维向量、只算 1 遍；4 路只拓宽了层间残差通道。
2. **为什么 Sinkhorn 不能在推理前离线算死？为何双随机矩阵能稳住百层训练？** 系数由每个 Token 现场动态投影生成（对应 555 GFLOPs）；双随机矩阵兼具**非扩张、各路总和守恒（行列和为 1，有限次 Sinkhorn 迭代近似满足）与乘法封闭性**，跨深度连乘不易发散或整体塌缩（但不保证各路差异均可逆恢复）。
3. **Single-Pass mHC 是令 $h^{\text{post}} = h^{\text{pre}}$ 吗？如何把访存从 $18d$ 砍到 $10d$？** 不是；它让 $h_{\ell+1}^{\text{pre}}$ 延迟一个子层沿用上一轮算好的值，打破全局归约同步屏障，使数据进一次寄存器同步完成状态更新、混入下层输入与累加下轮系数。
4. **mHC 和 AttnRes 额外占用的显存会随上下文长度无限膨胀吗？** 不会，它们属于单次前向的临时激活，算完即释放，与跨步驻留的 KV Cache 本质不同。
