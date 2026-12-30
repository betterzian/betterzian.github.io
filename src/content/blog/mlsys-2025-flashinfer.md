---
title: "FlashInfer: Efficient and Customizable Attention Engine for LLM Inference Serving"
date: 2025-11-22
description: "MLSys 2025 论文精读：面向异构 KV Cache 存储布局与多请求共享前缀的高效可定制注意力计算引擎。"
category: "论文精读"
subcategory: "MLSys 2025"
series: "MLSys 2025"
lang: "zh"
tags:
  - "MLSys"
  - "LLM Serving"
  - "Attention Kernel"
---

> **一句话速览**：FlashInfer 将异构 KV Cache 布局（PagedAttention 页表、RadixAttention 前缀树等）统一抽象为**可组合的块稀疏行（BSR）矩阵**，配合 `LDGSTS` 异步聚集与自适应 Tile 微内核、基于仿函数模板的 **JIT 变体编译器**，以及兼容 **CUDA Graph 的确定性持久化负载均衡运行时**，解决 LLM 服务中工作负载多样与注意力变体频出的工程瓶颈。
>
> **精读论文**：[FlashInfer: Efficient and Customizable Attention Engine for LLM Inference Serving](https://mlsys.org/virtual/2025/poster/3259)（MLSys 2025）

---

## 一、问题与挑战

1. **工作负载多样性与输入动态性**：LLM 服务同时包含 Prefill 与 Decode 两种算术强度截然不同的计算模式，序列长度高度动态，并叠加前缀共享、树状解码等复杂访问拓扑，极易造成 SM 负载不均衡。
2. **硬件实现高度定制化需求**：异构 KV Cache 布局（分页、前缀树）与跨代 GPU 架构（Turing → Ampere → Hopper）需要定制流水线，同时还须持续支持 GQA、滑动窗口、Soft Cap、FlashSigmoid 等层出不穷的注意力变体。

---

## 二、核心设计与解决方法

### 1. KV-Cache 存储抽象：统一与可组合的块稀疏行（BSR）格式

#### 块稀疏行（BSR）作为统一存储格式
- **背景**：vLLM 的 `PagedAttention` 与 SGLang 的 `RadixAttention` 均采用非连续块存储，每块含若干 Token 的 Key/Value 向量（形状 `[H, D]`）。
- **统一抽象**：FlashInfer 将页表、基数树与树状注意力统一抽象为**块稀疏行（Block-Sparse Row, BSR）矩阵**——行对应查询，列对应 KV-Cache 块，非零块表示该查询可访问的 KV 块。
- **张量表示**：查询与输出存为紧凑的**不规则张量（Ragged Tensors）**免去 Padding；KV-Cache 按 BSR 存储，块尺寸 `(B_r, B_c)` 由应用按需设定（`B_r` 对齐查询 Tile 大小，`B_c` 对应物理页包含的 Token 数）。
- 原文**图 2** 展示了将页表映射为 `(B_r=4, B_c=1)` BSR 矩阵的过程。

#### 可组合格式（Composable Format）提升片上复用
- **单一块大小的矛盾**：大 `B_r` 便于同块多查询在共享内存/寄存器复用 KV，但无前缀共享时会引发碎片浪费；小 `B_r` 减少碎片，却被迫退回低带宽全局内存或 L2 缓存读取。
- **分解组合方案**：依据前缀共享先验将稀疏矩阵逻辑分解——共享前缀部分形成稠密子矩阵，采用**大 `B_r`** 吃满共享内存复用；各请求独有尾部采用**小 `B_r`** 消除碎片。全程无需搬移 KV 数据，仅计算对应子矩阵的索引与指针数组（原文**图 3** 示例将共享前缀存为 `(3,1)` 块、唯一尾部存为 `(1,1)` 块）。

### 2. 计算抽象：异步聚集与多尺寸微内核

FlashInfer 基于 CUDA / CUTLASS 构建 FlashAttention 模板，覆盖 Turing 至 Hopper 架构。

#### 全局内存到共享内存的异步聚集
- **挑战**：任意块尺寸未必对齐 Tensor Core 指令形状（如 `16×16`）。
- **两步解耦**：先依据 BSR `indices`（稀疏）或仿射变换（稠密）将分散的 KV 块**异步聚集（Gather）**至连续共享内存，再调用标准高效 Tensor Core 指令执行稠密乘加。
- **架构适配**：使用 `LDGSTS`（`cp.async`）最大化访存带宽（FlashInfer 对应实现中单线程单次拷贝宽度为 **16 B / 128 bit**，指令中的 `L2::128B` 指 L2 缓存 128 B 预取粒度，两者属不同层次）；Hopper 的 TMA 仅支持连续访存，因此仅在 KV 连续时启用 TMA，其余情况回退 Ampere 风格异步拷贝（原文**图 4**）。

#### 自适应 Tile 大小的微内核
针对 Prefill 与 Decode 算术强度差异，FlashInfer 提供 `(1, 16, 32, 64, 128) × (32, 64, 128)` 组合微内核并按启发式选择：
1. 依批次平均查询长度选择可满足该长度的最小行 Tile `T_q`；
2. 将寄存器与共享内存占用建模为 `T_kv` 的函数，选择最大化 SM 占用率的 `T_kv`；
3. 当 `T_q = 1` 时采用 CUDA 核心（Tensor Core 最小行数为 16）；在 Hopper / FA3 上提供 64 倍数行 Tile 以匹配 `WGMMA` 指令。

### 3. 面向注意力变体的 JIT 编译器

为免去为每个注意力变体手写 CUDA 内核的维护负担，FlashInfer 提出**变体规范 + JIT 编译模板**：
- **仿函数规范（Variant Specification）**：用户通过自定义仿函数类声明 `QueryTransform / KeyTransform / ValueTransform`（融合 LayerNorm、RoPE、投影）、`LogitsTransform / LogitsMask`（滑动窗口、Soft Cap）、`OutputTransform` 及可选 Softmax（如 FlashSigmoid）。
- **JIT 流程**：将用户 CUDA 代码片段与 Tile 配置注入预定义模板生成完整 CUDA 内核，经 PyTorch JIT 编译为自定义算子或借 DLPack 接入其他框架（原文**图 5** 以 FlashSigmoid 为例）。

### 4. 动态感知负载均衡运行时

#### 负载均衡调度（原文图 6 与算法 1）
1. **规划（CPU `plan`）**：读取当前批查询与 KV 长度，生成每个 CTA 的工作队列与部分输出聚合索引映射；
2. **执行（GPU `run`）**：将规划元数据异步拷入 GPU 工作空间，启动**持久化内核（Persistent Kernel）**完成注意力计算与结果聚合。

#### 关键工程特性
- **确定性**：不使用原子操作，相同输入严格按固定顺序聚合，保障输出确定性；
- **原生兼容 CUDA Graph**：内核网格尺寸编译期固定、工作空间指针跨步不变，且注意力和聚合融合于单持久化内核，整个 `run` 可直接被 CUDA Graph 捕获与回放。

### 5. 编程接口

FlashInfer 提供简洁的 PyTorch 封装 `AttentionWrapper(attn_spec, task_info, workspace)`（原文**代码清单 1**）：初始化阶段完成 JIT 编译；每步推理先在 CPU 调 `plan` 生成调度计划，再在 GPU 回放被 CUDA Graph 捕获的 `run`。面对可组合格式，只需为不同块大小创建对应 `AttentionWrapper` 实例并在运行时按配置匹配即可。

---

## 三、延伸知识点

### 1. Prefill、Decode 与 KV Cache

- **预填充（Prefill）**：并行处理完整输入序列并写入全部历史 Key/Value，特征为**计算密集、GPU 利用率高**。
- **解码（Decode）**：自回归逐 Token 生成，特征为**内存带宽受限、单请求利用率低**，需靠批处理摊薄权重读取。
- **KV Cache 协作流程**：以当前已知 Token $t$ 预测 $t+1$ 时，计算 $Q_t, K_t, V_t$ 并将 $K_t, V_t$ 追加进缓存；前 $1 \dots t-1$ 个历史 Token 的 $K, V$ 直接从缓存读取，结合当前 $K_t, V_t$ 算出 logits 并采样出 $t+1$，在下一步前向中再计算 $t+1$ 的 QKV 并追加。

### 2. FlashAttention 核心思想

FlashAttention 通过 **IO 感知设计**减少 HBM 与片上 SRAM 间的往返读写，核心包含三项技术：
- **Tiling（分块）**：切分 $Q, K, V$ 载入片上 SRAM 分块迭代；
- **重计算（Recomputation）**：前向不落盘庞大中间注意力矩阵，反向借归一化因子现场重算，以少量算力换取大幅显存与访存节省；
- **Kernel Fusion（算子融合）**：将矩阵乘、Mask 与 Softmax 融合进单个 CUDA 核，避免中间结果写回 HBM。

### 3. 不规则张量（Ragged Tensors）

又称 Jagged Tensor，用扁平一维 `Values` 向量配边界偏移数组 `Row Splits`（如 `["Hello", "How", "are", "you", "Good", "morning"]` 配 `[0, 1, 4, 6]`）紧凑存储变长序列，彻底消除 Padding 带来的算力与显存浪费（与 [LLM 推理调度演进全图](../ai-infra/serving/batching-chunked-prefill-pd-and-edge/) 中的 `cu_seqlens` 一致）。

### 4. 块稀疏注意力（Block Sparsity）

将注意力矩阵 $QK^T$ 逻辑划分为连续方块，按块级稀疏模式（局部窗口、全局锚点、随机或带状）仅对选中块对调用 FlashAttention 内核计算，跳过其余块的矩阵乘与 Softmax。

### 5. 操作强度与 Roofline 模型

操作强度（算术强度）定义为**总执行操作数（FLOPs）与总数据搬运量（Bytes）之比**。给定硬件峰值算力 $P_{\text{peak}}$、显存带宽 $BW$ 与算术强度 $I$，Roofline 性能上界为（详细算账方法见 [AI Infra 第一性原理算账指南](../ai-infra/performance/roofline-capacity-and-latency-accounting/)）：

$$
P \le \min\!\left(P_{\text{peak}},\; BW \times I\right)
$$

当 $I > P_{\text{peak}} / BW$ 时上界受限于算力（**Compute-Bound**）；当 $I < P_{\text{peak}} / BW$ 时受限于内存带宽（**Memory-Bound**）。实际可达性能还受并行度、访存模式与内核发射开销制约。

> **延伸对照**：针对多层树状共享前缀推理的专用内核优化，另见同场论文精读 [FastTree 笔记](../mlsys-2025-fasttree/)。

---

## 自查清单（半年后回看 30 秒激活记忆）

1. **FlashInfer 如何用一个引擎同时兼容 PagedAttention 与 RadixAttention？** 将页表与前缀树统一抽象为块稀疏行（BSR）矩阵，并支持按共享前缀与独有尾部拆分为不同 `B_r` 的可组合 BSR 格式。
2. **FlashInfer 为什么将运行时拆分为 CPU `plan` 与 GPU `run` 两步？** 序列长度每步动态变化，在 CPU 轻量算好负载均衡队列与聚合映射并写入固定地址工作空间，使 GPU 侧单持久化内核 `run` 保持网格与指针不变，从而原生兼容 CUDA Graph。
3. **面对层出不穷的注意力变体（Soft Cap、FlashSigmoid 等），FlashInfer 如何避免内核维护爆炸？** 提供基于仿函数规范（Variant Specification）的 CUDA 模板与 JIT 编译器，按需注入变换片段自动编译高性能算子。
