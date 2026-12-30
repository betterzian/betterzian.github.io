---
title: "FastTree: Optimizing Attention Kernel and Runtime for Tree-Structured LLM Inference"
date: 2025-11-22
description: "MLSys 2025 论文精读：针对树状结构大模型推理场景优化注意力算子与运行时调度，降低显存带宽瓶颈。"
category: "论文精读"
subcategory: "MLSys 2025"
series: "MLSys 2025"
lang: "zh"
tags:
  - "MLSys"
  - "LLM Serving"
  - "Tree Attention"
---

> **一句话速览**：针对多请求共享前缀形成的树状推理结构（如 Radix Tree），FastTree 将节点分组建模为**二元边赋值问题**并用基于填充与归约代价的 BFS 贪心启发式在线求解，再配合**以“上下文—查询组”为单位的持久化多阶段分块内核**，把解码期 GEMV 聚合为 Tensor Core 友好的 GEMM，显著减少共享 KV 的重复 HBM 读取。
>
> **精读论文**：[FastTree: Optimizing Attention Kernel and Runtime for Tree-Structured LLM Inference](https://mlsys.org/virtual/2025/poster/3278)（MLSys 2025）

---

## 一、问题与挑战

现有 LLM 服务系统（如 SGLang）虽通过基数树（Radix Tree）在内存层面共享了 KV 缓存，但传统“查询分离”的注意力计算内核忽略了树状共享拓扑：将每个查询对应的 KV 拼接后分派到**独立 GPU 线程块**计算，由此引发两大性能瓶颈：

1. **冗余全局内存访问**：被多个查询共享的 KV 缓存被不同线程块反复从慢速 HBM 加载，无法在高速片上共享内存中复用；
2. **Tensor Core 利用率极低**：解码阶段单个查询的 $Q$ 为单向量，与 KV 形成矩阵—向量乘（GEMV），无法满足 Tensor Core 矩阵块形状要求，被迫退回 CUDA 核心或靠填充引入大量无效计算。

---

## 二、问题建模

### 1. 上下文—查询分组

![Figure4](/images/posts/FastTree-Figure4.png)

不同分组策略在不同的树形态与并发配置下各有优劣，直接决定 KV 复用率与填充浪费。

### 2. 决策空间：二元边赋值（Binary Edge Assignment）

![Figure5](/images/posts/FastTree-Figure5.png)

FastTree 将分组优化建模为**为树中每条边分配二进制值（0 或 1）**：
- **`f(edge) = 1`（连接 / 拼接）**：父节点与子节点的上下文拼接为一个整体上下文处理；
- **`f(edge) = 0`（切断 / 分割 KV）**：父节点与子节点拆为两个独立上下文组分别计算，后续再做归约。

![equation2](/images/posts/FastTree-equation2.png)

---

## 三、解决方法

### 1. 基于开销的在线贪心启发式算法

由于推理树结构动态变化，FastTree 采用轻量的**广度优先搜索（BFS）**在线遍历树，对每条边 $v \to l$ 评估两种赋值的综合开销并择优。开销由**填充开销**与**中间结果归约开销**两部分构成：

#### 填充开销（Padding Cost）

当查询数或上下文长度无法被 GPU 分块大小（Tile Size）整除时，最后一个 Tile 会出现共享内存闲置与 Tensor Core 无效计算。给定 Tile 大小 $TS$ 与实际维度 $N$，填充元素数定义为：

$$
\text{Pad}(TS, N) = TS - \bigl((N - 1) \bmod TS + 1\bigr)
$$

其中 $(N - 1) \bmod TS + 1$ 为最后一个不完整 Tile 的有效元素数。例如 $TS=16, N=20$ 时，末块有效元素为 4、填充 12 个（末块 75% 的计算与访存浪费）。由此定义查询维、上下文维及加权综合填充开销：

$$
C_{P,q}(nQ, len) = \text{Pad}(TS_q, nQ) \cdot len \cdot d
$$

$$
C_{P,c}(nQ, len) = nQ \cdot \text{Pad}\!\left(TS_c,\, \min(len, TS_c)\right) \cdot d
$$

$$
C_P(nQ, len) = \alpha \cdot C_{P,q}(nQ, len) + \beta \cdot C_{P,c}(nQ, len)
$$

- 在上下文维度取 $\min(len, TS_c)$，是因为遍历拼接过程中 $len$ 持续增长，超过 $TS_c$ 后难以在当前步精确预估最终尾部余数，故只计当前步不超过 Tile 大小的部分；
- $\alpha, \beta$ 为硬件剖析标定的经验权重（如针对 H100）。

#### 中间结果归约开销（Reduction Cost）

选择不拼接上下文（分割 KV）时，部分注意力输出与归一化状态须写回全局内存，再由轻量归约内核合并：

$$
\text{SplitKVCost}_R = \gamma \cdot nQ_l \cdot d
$$

其中 $nQ_l$ 为子节点 $l$ 关联的查询数，$d$ 为头维度，$\gamma$ 为硬件标定的经验延迟系数。

#### 边 $v \to l$ 的两种赋值代价对比

- **选择一：分割 KV（不拼接，`f = 0`）**：父子拆为两组分别算填充开销，并承担归约开销：
  $$
  \text{SplitKVCost} = C_P(nQ_{\text{curr}}, len_v) + C_P(nQ_l, len_l) + \gamma \cdot nQ_l \cdot d
  $$
- **选择二：分割查询（拼接，`f = 1`）**：父节点查询拆分为“仅留父节点（$nQ_{\text{curr}} - nQ_l$）”与“拼接父子上下文（$nQ_l$）”两组，无归约开销：
  $$
  \text{SplitQCost} = C_P(nQ_{\text{curr}} - nQ_l, len_v) + C_P(nQ_l, len_v + len_l)
  $$

#### GPU 高效长上下文分割（Long Context Splitting）

若完成分组后仍存在线程块数少于 GPU 容量（块级并行度不足）或个别超长上下文节点拖慢整批（长尾效应），FastTree 进一步**动态切分长上下文节点**以提升 SM 利用率与负载均衡。

### 2. 内核设计：面向“上下文—查询组”的多阶段分块内核

常规查询分离式注意力内核为每个查询分配独立线程块，导致共享 KV 重复读取且解码期退化为 GEMV（**[补] 注**：[FlashInfer](../mlsys-2025-flashinfer/) 本身已通过可组合 BSR 格式与共享前缀分解支持前缀复用，并非纯查询分离；FastTree 进一步针对一般多层树状拓扑提出了统一树分组调度与多阶段分块内核）。

FastTree 的根本转变是以**“上下文—查询组”（一个共享上下文 + 多个聚合查询）**为单位分配线程块集合：

![figure8](/images/posts/FastTree-Figure8.png)

1. **单核统一执行（“一核多用”）**：用单个 GPU 内核统一处理整棵树上的全部上下文—查询组，既拉高同时活跃线程块数占满 SM，又消除逐组/逐查询启动内核的开销。
2. **类 FlashAttention 的组内聚合计算**：
   - 将组内 $Q$ 矩阵沿查询维切 Tile 并行分派至线程块，顺序迭代上下文维的 $K, V$ Tile；
   - **共享内存复用 $K, V$**：同一 $Q$ Tile 内的多个聚合查询共用一次加载进共享内存的 $K$ Tile，大幅削减 HBM 流量；
   - **激活 Tensor Core**：每个 $Q$ Tile 聚合多个查询（如 16 个），使计算从 GEMV 升级为 Tensor Core 擅长的 GEMM。
3. **中间结果与 Online Softmax 归约**：每组向全局内存写出中间输出矩阵 $\mathbf{O}$ 与 $\text{LogSumExp}$ 向量 $\mathbf{L}$，再由轻量归约内核利用 $\text{LogSumExp}$ 数值稳定地重缩放合并为最终输出。
4. **多阶段分块（Multi-Phase Tiling）**：靠近根节点聚合查询多，采用**大 Q-Tile** 最大化 KV 复用；靠近叶子节点聚合查询少，改用**小 Q-Tile** 避免共享内存浪费与 SM 占用率下降。FastTree 将树划分为多个阶段分别匹配预配置 Tile 尺寸的内核，在数据复用与 GPU 占用率间取得平衡。

---

## 四、延伸知识点

### 1. 基数树（Radix Tree）

Radix 树源于前缀树（Trie），通过**压缩单分支父子节点**节省空间（例如高效存储可变长 IP 前缀 `192.168.1.0/24`）。狭义上 **Patricia 树**是基数为 2（按位分叉）的 Radix 树特例，广义上两者常互换指代压缩前缀树。

![Trie](/images/posts/FastTree-Trie.png)

![Radix Tree](/images/posts/FastTree-radix-tree.png)

### 2. 长尾效应（Long-Tail Effect）

批量请求中 Prompt 与输出长度高度不均：在**静态批处理（Static Batching）**下，若 32 条请求中 31 条生成 10 Token 即结束、第 32 条生成 200 Token，整批必须空等最慢请求完成（即长尾）；而在连续批处理（Continuous Batching）下，已完成请求可在迭代间及时移出并接纳新请求。

### 3. Online Softmax 演进

设输入向量 $\mathbf{z} = [z_1, z_2, \dots, z_K]$：

- **Naive Softmax**（2 次 load + 1 次 store，存在指数上溢风险）：
  $$
  \text{Softmax}(z_i) = \frac{e^{z_i}}{\sum_{j=1}^{K} e^{z_j}}
  $$
- **Safe Softmax**（减去最大值 $m = \max_{k=1}^{K} z_k$ 防溢出，但需 3 次 load + 1 次 store）：
  $$
  \text{Softmax}(z_i) = \frac{e^{z_i - m}}{\sum_{j=1}^{K} e^{z_j - m}}, \qquad m = \max_{k=1}^{K} z_k
  $$
- **Online Softmax**：在 Safe Softmax 基础上利用同底指数乘除恒等式，**单遍扫描同时维护局部最大值与归一分母**，将访存重新压回 **2 次 load + 1 次 store**。

![algorithm](/images/posts/FastTree-algorithm.png)

![proof](/images/posts/FastTree-proof.png)

---

## 自查清单（半年后回看 30 秒激活记忆）

1. **FastTree 为何把树状注意力分组建模为二元边赋值问题？** 对树中每条父子边选 `0`（分割 KV、需归约开销）或 `1`（拼接上下文、拆查询组、改填充开销），可在 BFS 遍历中以轻量代价公式在线权衡填充浪费与归约开销。
2. **FastTree 内核如何在 Decode 阶段激活 Tensor Core 并减少 HBM 读取？** 将共享同一祖先上下文的多个查询聚合成“上下文—查询组”，让同组多查询复用片上共享内存中的同一份 KV Tile，并把 GEMV 转化为 GEMM。
3. **为什么需要 Multi-Phase Tiling？** 根节点附近查询密集适合大 Q-Tile 提高 KV 复用，叶节点附近查询稀疏须切换小 Q-Tile 防止共享内存浪费与 SM 占用率暴跌。
