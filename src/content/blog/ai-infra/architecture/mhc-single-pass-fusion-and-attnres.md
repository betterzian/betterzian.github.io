---
title: "残差流拓宽革新：4 路 mHC、Sinkhorn 流形约束与 Single-Pass 流式融合"
date: 2026-12-09
description: "从零拆解 DeepSeek V4/V4.1 的 4 路流形约束超连接（mHC）与 Single-Pass Mega-mHC：附 4×2 手算数字例、555 GFLOPs 动态投影账本、Birkhoff 双随机定理（反驳炼丹论）、GPU 寄存器流式融合原理与 26d→18d→10d HBM 访存账，并横向对比 Kimi K3 AttnRes。"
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

> **一句话速览**：4 路 mHC（Manifold-Constrained Hyper-Connections）绝不是把昂贵的 Attention 和 FFN 独立算 4 遍，而是**把子层外面传递信息的“残差草稿纸”从 1 车道拓宽成 4 车道、重型子层依然只算 1 遍**，借此将“信息通道宽度”与“子层算力宽度”彻底解耦。再用 **Sinkhorn 迭代**把混合矩阵锁死在**乘法封闭的双随机流形**上保证百层训练不崩；最终在 DeepSeek V4.1 Flash 中，通过把入口系数 $h^{\text{pre}}$ **延迟一个子层（1-step lookahead）**打破全局归约死锁，让 4 路残差更新实现真正的 **Single-Pass 寄存器流式融合**，将单子层激活 HBM 流量从 $18d$ 砍到物理极限 **$10d$**！

---

## 一、先破除最大误解：“4 路残差”不是把 Attention / FFN 算 4 遍！

初读《深入理解 AI Infra》第 2.5.2 节时，最容易陷入两个直觉误区：
- **误区 1**：“保持 4 路”是不是把每一路各自独立送进 Attention 和 FFN 算 4 遍，再相加归一化？—— **绝不是！最耗算力的子层 $f_\ell(\cdot)$ 永远只吃 1 条 $d$ 维向量、只算 1 遍！**
- **误区 2**：“Sinkhorn 归一化”是不是对 4 路相加后的特征向量做归一化？—— **不是！它是先对那个小小的 $4 \times 4$ 混合系数矩阵 $H_\ell^{\text{res}}$ 做归一化！**

用“草稿纸 / 车道”类比一眼看透：
- **普通残差（单车道）**：每个 Token 在层间只带 1 条 4096 维向量 $x_\ell \in \mathbb{R}^{1 \times 4096}$，每层硬往同一张草稿纸上覆盖叠加：$x_{\ell+1} = x_\ell + f_\ell(x_\ell)$，浅层词法、中层指代、深层逻辑全挤在一起容易串味。
- **4 路 mHC（四车道）**：给每个 Token 分配 4 条并行传递的 4096 维向量（4 本草稿纸），打包成 $X_\ell \in \mathbb{R}^{4 \times 4096}$：
  $$X_\ell = \begin{bmatrix} x_\ell^{(1)} \\ x_\ell^{(2)} \\ x_\ell^{(3)} \\ x_\ell^{(4)} \end{bmatrix} \in \mathbb{R}^{4 \times 4096}$$
  进子层前 4 路汇成 1 路算一遍，出子层后旧 4 路按 $4 \times 4$ 矩阵混匀、再把这 1 份子层输出按权写回 4 路！走完全部 43 层进 LM Head 前，再汇回 1 条 4096 维向量。

---

## 二、完整数学公式、动态系数由来与 $4 \times 2$ 手算数字例

### 1. mHC 单子层三步总公式

单个 Token 经过第 $\ell$ 个子层（Attention 或 MoE）时严格执行三步：

1. **进子层前（4 路汇成 1 路，子层只算 1 遍）**：用入口非负权重 $h_\ell^{\text{pre}} = [\alpha_1, \alpha_2, \alpha_3, \alpha_4] \in \mathbb{R}^{1 \times 4}$ 汇成 1 条向量：
   $$u_\ell = h_\ell^{\text{pre}} X_\ell = \sum_{k=1}^{4} \alpha_k x_\ell^{(k)} \in \mathbb{R}^{1 \times d}, \qquad y_\ell = f_\ell(u_\ell) \in \mathbb{R}^{1 \times d}$$
2. **出子层后（4 路旧状态互混 + 子层输出写回 4 路）**：
   $$X_{\ell+1} = \underbrace{H_\ell^{\text{res}} X_\ell}_{\text{4 路旧状态按 } 4\times 4 \text{ 矩阵混匀}} + \underbrace{h_\ell^{\text{post}} y_\ell}_{\text{1 份结果按权写回 4 路}}$$
   合写为总公式：
   $$X_{\ell+1} = H_\ell^{\text{res}} X_\ell + h_\ell^{\text{post}} f_\ell\!\left(h_\ell^{\text{pre}} X_\ell\right)$$

### 2. 系数从哪来？为什么不能在推理前把 Sinkhorn 提前算好写死？

这是一个极严密的反问：**如果 $h_\ell^{\text{pre}}, h_\ell^{\text{post}}, H_\ell^{\text{res}}$ 是静态模型权重，推理前把 Sinkhorn 算好写死不就零开销了吗？**

之所以不能提前算好，是因为在 mHC 中，这三个系数是**每个 Token 根据自己当前 4 路状态“现场动态算出来”的（动态投影 + 静态偏置）**！权重里真正存的是投影矩阵 $\varphi_\ell$ 与偏置 $b_\ell$：

1. **拍平归一化**：把 $X_\ell \in \mathbb{R}^{4 \times d}$ 首尾拍平成 $\mathbb{R}^{1 \times 4d}$ 经 RMSNorm 得 $\tilde{x}_\ell$；
2. **动态投影 + 静态偏置（产出 $4 + 4 + 16 = 24$ 个原始系数）**：
   $$\tilde{h}_\ell^{\text{pre}} = \alpha_\ell^{\text{pre}} (\tilde{x}_\ell \varphi_\ell^{\text{pre}}) + b_\ell^{\text{pre}}, \quad \tilde{h}_\ell^{\text{post}} = \alpha_\ell^{\text{post}} (\tilde{x}_\ell \varphi_\ell^{\text{post}}) + b_\ell^{\text{post}}, \quad \tilde{H}_\ell^{\text{res}} = \alpha_\ell^{\text{res}} \operatorname{mat}(\tilde{x}_\ell \varphi_\ell^{\text{res}}) + b_\ell^{\text{res}}$$
3. **现场 Sinkhorn-Knopp 迭代（默认 ~20 步）**：对 $\tilde{H}_\ell^{\text{res}}$ 逐元素取 $\exp$ 保证严格为正，再交替把每行除以行和、每列除以列和，迭代压成**双随机矩阵（每行之和 $=1$、每列之和 $=1$、元素非负）**：
   $$H_\ell^{\text{res}} = \operatorname{Sinkhorn}\!\left(\exp(\tilde{H}_\ell^{\text{res}})\right)$$

> **精确复算验证教材数字！**  
> 书里说 8K 输入下 DeepSeek V4-Flash（43 层 $\times$ 2 子层 $= 86$ 子层，$4 \times 4096 = 16{,}384$ 维投出 24 系数）“mHC 混合投影约需 **555 GFLOPs**，非矩阵运算约需 **149 GFLOPs**”。直接拿上面动态投影公式一算：
> $$8192\text{ tokens} \times 86\text{ 子层} \times 2 \times 16{,}384 \times 24 = 554.05\text{ GFLOPs} \approx \mathbf{555\text{ GFLOPs}}$$
> 几乎一字不差！而那 149 GFLOPs 非矩阵运算，正是 8192 个 Token 在 86 个子层里现场跑 RMSNorm、$\exp$ 和 Sinkhorn 迭代的总和！（若砍掉动态投影只留静态偏置 $b$，确实可提前算死零开销，但所有 Token 被迫走死板固定比例，表达能力会明显缩水。）

### 3. 手算一个 $4 \times 2$ 迷你数字例子（把每道车道简化为 2 维）

设某 Token 当前的 4 条车道状态为：

$$
X_\ell = \begin{bmatrix} 10 & 0 \\ 0 & 10 \\ 2 & 2 \\ 4 & 0 \end{bmatrix}
\begin{array}{l} \leftarrow \text{第 1 路} \\ \leftarrow \text{第 2 路} \\ \leftarrow \text{第 3 路} \\ \leftarrow \text{第 4 路} \end{array}
$$

1. **汇合进子层（只算 1 次）**：设 $h^{\text{pre}} = [0.5, 0.5, 0, 0]$（只看第 1、2 路）：
   $$u_\ell = 0.5[10, 0] + 0.5[0, 10] = [5, 5] \xrightarrow{f_\ell(\cdot)\text{ 只跑 1 遍}} y_\ell = [2, 4]$$
2. **4 路旧状态经双随机矩阵 $H^{\text{res}}$ 互混**（注意每行之和、每列之和均恰好为 1）：
   $$H^{\text{res}} = \begin{bmatrix} 0.8 & 0.2 & 0 & 0 \\ 0.2 & 0.8 & 0 & 0 \\ 0 & 0 & 0.5 & 0.5 \\ 0 & 0 & 0.5 & 0.5 \end{bmatrix} \implies H^{\text{res}} X_\ell = \begin{bmatrix} 8 & 2 \\ 2 & 8 \\ 3 & 1 \\ 3 & 1 \end{bmatrix}$$
3. **把 1 份输出 $y_\ell = [2, 4]$ 按 $h^{\text{post}} = [1, 0, 0.5, 0]^T$ 写回 4 路**：
   $$X_{\ell+1} = \begin{bmatrix} 8 & 2 \\ 2 & 8 \\ 3 & 1 \\ 3 & 1 \end{bmatrix} + \begin{bmatrix} 1 \\ 0 \\ 0.5 \\ 0 \end{bmatrix} [2, 4] = \begin{bmatrix} 10 & 6 \\ 2 & 8 \\ 4 & 3 \\ 3 & 1 \end{bmatrix}$$

重型子层 $f_\ell$ 全程只跑了 **1 遍**，却实现了“按需选车道读入 $\to$ 车道间守恒混匀 $\to$ 按需选车道写回”的精细跨层路由！

---

## 三、反驳“炼丹论”：mHC 背后的算力经济学与 Birkhoff 定理

第一眼看“强行拆 4 路”很像拍脑袋魔改，但其实背后有极硬的**算力经济学**与**线性代数定理**支撑：

1. **算力经济学（解耦通道宽度与子层宽度）**：
   - 标准 Transformer 中，隐藏维度 $d$ 同时是“层间草稿纸宽度”和“Attention / FFN 矩阵宽度”。想把草稿纸扩宽 4 倍（$4096 \to 16384$），传统做法下矩阵权重与 FLOPs 会按平方暴涨 **$4^2 = 16$ 倍**，根本算不起。
   - mHC 把两者彻底拆开：层间草稿纸拓宽 4 倍（$4 \times 4096$），最烧算力的主干子层依然钉死在 4096 维，用极小的拓扑成本开辟了一条全新的扩容维度！
2. **数学底座（为什么非得用 Sinkhorn 锁死双随机矩阵？）**：
   - 早期无约束超连接（HC）在小模型上有效，一放大到百亿千亿就频繁 Loss 飙升崩盘——因为标准残差能堆百层的核心是**恒等映射（Identity Mapping）**，而无约束 $4 \times 4$ 矩阵连乘几十层特征值会指数级爆炸或塌缩！
   - Sinkhorn 把 $H_\ell^{\text{res}}$ 投影到**双随机矩阵流形（Birkhoff 多面体）**上，同时吃满两条铁律：
     - **非扩张性与各路总和守恒**：每行之和 $= 1$（新车道是严格凸组合平均，信号幅值绝不爆炸）；每列之和 $= 1$（混合前后四路特征的总和与均值严格守恒，避免某一路整体被无限放大或清零）。但需注意，**双随机约束并不保证各路信息都可逆、可恢复**——例如所有元素全为 $1/4$ 的双随机矩阵会把四路输出全部压成同一个均值、抹平全部路间差异（上文 $4\times 2$ 手算例子里 $H^{\text{res}}$ 的第 3、4 行相同，也已把第 3、4 路合并成了相同的 `[3, 1]`）；
     - **乘法封闭性（最关键！）**：**任意多个双随机矩阵连乘，结果依然是双随机矩阵！** 无论堆 40 层还是 100 层，理论上的跨深度复合变换 $\prod H_\ell^{\text{res}}$ 自动保持非扩张与均值守恒（注：工程中有限次 Sinkhorn 迭代，如默认 20 步，对双随机约束通常是近似满足）。
3. **哪一部分才属于工程权衡（“经验甜点”）？**  
   具体选 **4 路** 而非 2 路或 8 路：2 路跨层自由度偏小，8 路会让残差读写与流水线通信翻倍；DeepSeek 实测 4 路配合算子融合，大规模训练额外耗时可压到仅 **~6.7%**，正好落在性价比甜点。

---

## 四、从 Two-Pass 死锁到 Single-Pass Mega-mHC：GPU 寄存器流式融合解剖

进入 DeepSeek V4.1 Flash，mHC 升级成了 **Single-Pass mHC**。先破除一个常见猜想：**Single-Pass 绝对不是让 $h^{\text{post}} = h^{\text{pre}}$**，它动的是 **$h^{\text{pre}}$ 的计算时机**——用的恰恰是我们在 [MoE 跨层预取](../moe-execution-routing-and-prefetching/) 中见过的一脉相承的 **1-step lookahead（延迟 / 提前一个子层）** 思想！

### 1. 原版 mHC 的死结：明明 3 个系数出自同一个 $X_\ell$，为何仍被迫反复读 HBM？

卡死的地方不在“算系数”，而在**“算系数”和“乘系数”之间隔着一道硬件无法跨越的全局归约屏障**：
- 要算出 $h_{\ell+1}^{\text{pre}}$，必须把整张新状态 $X_{\ell+1}$ 的全部 $4 \times d$（如 20,480）个数从头到尾扫完做 RMSNorm 与点积求和；
- 在扫第 1 遍时，$h_{\ell+1}^{\text{pre}}$ 还没算完，根本没法顺手乘出 $u_{\ell+1}$；等全部 $d$ 列扫完系数终于出炉，刚才路过寄存器的数据早就滑出去了（寄存器装不下整张大矩阵），被迫把 $X_{\ell+1}$ 踢回 HBM，**再从 HBM 重抓一遍**！

### 2. Single-Pass 破局：延迟一个子层 + 第 $j$ 列在寄存器里的“完整一生”

Single-Pass mHC 故意让第 $\ell+1$ 层不再等真正更新完的 $X_{\ell+1}$ 现算自己的输入混合系数，而是**直接沿用上一轮（基于旧状态 $X_\ell$）早已算好、躺在片上就绪的 $h_{\ell+1}^{\text{pre}}$**！

数据依赖瞬间断开！在子层 $\ell$ 结束、子层 $\ell+1$ 开始的交界处，融合内核 **Mega-mHC** 让上千个 GPU 线程并行按列抓数进寄存器——看**第 $j$ 列在寄存器里的完整一生**：

```text
线程从 HBM 一次抓入第 j 列的 5 个数：旧残差 X_ℓ[:, j] (4个) + 子层输出 y_ℓ[j] (1个)
把这 5 个数按在寄存器里不动，一口气连干三件事：
  ├─ 1. 算新残差并写回：用已就绪的 H_ℓ^res, h_ℓ^post 算出 X_{ℓ+1}[:, j] (4个) ──▶ 写回 HBM
  ├─ 2. 顺手算下层输入：趁这 4 个新数还热乎着，直接乘已就绪的 h_{ℓ+1}^pre 得 u_{ℓ+1}[j] ──▶ 写回 HBM
  └─ 3. 顺手攒下轮系数：把这 4 个新数的平方和与投影点积累加到片上累加器（无需等其他列！）
干完即踢出寄存器，换下一批列！全部 d 列扫完一遍 ──▶ HBM 刚好只读 1 遍，且下轮系数同时出炉！
```

这就是 GPU 底层最核心的 **流式算子融合（Single-Pass Streaming Fusion）** 哲学（也是 [算子融合与 CUDA Graph](../../runtime/gpu-bottlenecks-fusion-and-cuda-graph/) 与 FlashAttention 的共通灵魂）：**想尽办法改写数学顺序，让数据进一次寄存器就把所有能干的活全干完。**

### 3. 三档 HBM 激活访存精确账（彻底厘清“加 post 读写”口径！）

设残差状态 $X$ 占 $nd$，子层输入 $u$ 与输出 $y$ 各占 $d$（24 个标量系数极小略去）。拆开每个内核看真实 HBM 读/写流量，立刻明白三种实现的差距：

1. **完全不融合（真·4 内核拆分）**：
   - 内核 1（算系数）：读 $X_\ell$ $\implies nd$
   - 内核 2（乘 pre）：读 $X_\ell$，写 $u_\ell$ $\implies nd + d$
   - 内核 3（乘 res）：读 $X_\ell$，写中间矩阵 $Z_\ell = H_\ell^{\text{res}} X_\ell$ $\implies 2nd$
   - 内核 4（**加 post 读写**）：从 HBM 重读 $Z_\ell$ 和 $y_\ell$，加上 $h_\ell^{\text{post}} y_\ell$ 后写回 $X_{\ell+1}$ $\implies 2nd + d$
   - **合计**：$(6n + 2)d$
2. **原版 mHC 常规 3 内核（把 res 与 post 融合，跳过中间矩阵 $Z_\ell$）**：
   - 内核 1（算系数 $nd$）+ 内核 2（乘 pre $nd + d$）+ 内核 3（res+post 融合读 $X_\ell, y_\ell$ 写 $X_{\ell+1}$：$2nd + d$）
   - **合计**：$(4n + 2)d$
3. **Single-Pass Mega-mHC（1 个流式融合内核）**：
   - 只读 1 遍 $X_\ell, y_\ell$：$(n + 1)d$；只写 1 遍 $X_{\ell+1}, u_{\ell+1}$：$(n + 1)d$
   - **合计**：**$(2n + 2)d$（触及每输入读 1 次、每输出写 1 次的物理下界！）**

代入 $n = 4$ 路一目了然：

| 实现方式 | 单子层交界 HBM 激活流量公式 | $n = 4$ 时的流量 | 相对物理下界倍数 |
| --- | --- | ---: | ---: |
| 完全不融合（4 内核） | $(6n + 2)d$ | **$26d$** | 2.6× |
| 原版 mHC（3 内核，已融 res+post） | $(4n + 2)d$ | **$18d$** | 1.8× |
| **Single-Pass Mega-mHC（1 内核）** | **$(2n + 2)d$** | **$10d$** | **1.0×（物理极限！）** |

---

## 五、横向对比：mHC（横向拓宽）vs Kimi K3 AttnRes（纵向回看）

理解了 mHC，第 2.5.2 节后半段 **Kimi K3 的 AttnRes（注意力残差连接）** 一眼即可对比透彻：

| 机制 | 跨层信息流方式 | AI Infra 显存与算力代价 |
| --- | --- | --- |
| **普通残差** | 单车道逐层累加 | 临时激活 1 份，几乎零额外开销 |
| **mHC（DeepSeek V4/V4.1）** | **横向拓宽**：4 路并行车道，每层用 $4 \times 4$ 双随机矩阵混匀 | 临时残差状态涨 4×；多出动态投影（555 GFLOPs）与 Sinkhorn 迭代（149 GFLOPs）；Single-Pass 可把激活 HBM 流量压至 $10d$ |
| **AttnRes（Kimi K3）** | **纵向回看**：依然单车道往前走，但保留前面若干浅层块输出不扔，当前层像做“深度维注意力”一样给前面各层打分加权 | 须把历史浅层块输出一直囤在显存里，直到深层全部用完才能释放 |

> **一条极其关键的生命周期红线**：无论是 mHC 的 4 路状态，还是 AttnRes 囤积的浅层块输出，它们都只属于**“单次前向执行期间的临时激活（Temporary Activation）”**——这一步前向算完立刻释放，**绝对不会像 KV Cache 那样跨着几百步 Decode 赖在显存里随上下文长度累积**！

---

## 自查清单（30 秒复盘残差革新）

1. **4 路 mHC 会让 Attention 和 FFN 算力翻 4 倍吗？** 不会，重型子层依然只吃 1 条 $d$ 维向量、只算 1 遍；4 路只拓宽了层间残差通道。
2. **为什么 Sinkhorn 不能在推理前提前算死？为何双随机矩阵能稳住百层训练？** 因为系数是每个 Token 现场动态投影算出的（验证出 555 GFLOPs）；双随机矩阵兼具**非扩张、各路总和守恒（行列和为 1，有限次 Sinkhorn 迭代近似满足）与乘法封闭性**，跨深度连乘不易爆炸或整体塌缩（但不保证各路差异都可逆恢复）。
3. **Single-Pass mHC 是让 $h^{\text{post}} = h^{\text{pre}}$ 吗？它如何把访存从 $18d$ 砍到 $10d$？** 不是；它让 $h_{\ell+1}^{\text{pre}}$ 延迟一个子层沿用上一轮算好的值，打破全局归约同步屏障，让数据进一次寄存器一口气完成更新、混入下层输入与累加下轮系数。
4. **mHC 和 AttnRes 额外占用的显存会随上下文长度无限膨胀吗？** 不会，它们属于单次前向的临时激活，算完即释放，与跨步驻留的 KV Cache 本质不同。
