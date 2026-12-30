---
title: "On-Device Language Models: A Comprehensive Review"
date: 2024-10-16
description: "Structured reading notes on deploying and optimizing large language models on resource-constrained edge and mobile devices."
category: "论文精读"
subcategory: "端侧模型"
series: "Edge & LLMs"
lang: "en"
tags:
  - "Edge Computing"
  - "LLMs"
  - "Survey"
---

> **Overview**: Structured reading notes covering on-device LLM constraints (compute, memory, energy, latency), resource-constrained training methods, efficient edge architectures, model compression (quantization, pruning, distillation, low-rank factorization), and open challenges in adaptive edge–cloud collaboration.
>
> **Paper**: [On-Device Language Models: A Comprehensive Review](https://arxiv.org/abs/2409.00088) *(Author–year citations below, such as `(Yao et al., 2024c)`, follow the bibliography of this review paper.)*

---

![image-on-device-1](/images/posts/image-on-device-1.png)

## 1. Foundations and Preliminaries

Deploying language models on edge and mobile devices faces three core hardware constraints: **limited computational power**, **reduced memory capacity**, and **strict energy budgets**. Common system-level responses distribute computational load across tiers and leverage models with varying capacities (see also the mobile UMA heterogeneous Prefill/Decode discussion in [LLM 推理调度演进全图](../ai-infra/serving/batching-chunked-prefill-pd-and-edge/)).

### Classic Training Techniques for Resource-Constrained Devices

- **Quantization-Aware Scaling (量化感知缩放)**: Automatically scales gradients of tensors across different bit precisions to fix inconsistent gradient scales in quantized graphs, keeping quantized training accuracy comparable to floating-point training.
- **Sparse Update (稀疏更新)**: Selectively updates weights in a subset of network layers and skips gradient computation for less important layers and sub-tensors, cutting both memory footprint and compute cost.
- **Tiny Training Engine (TTE, 微型训练引擎)**: Constructs the backward computation graph at compile time, prunes redundant nodes (such as gradients for frozen weights), and reorders operations to enable in-place updates and cut peak memory *(note: the original TTE paper's 256 KB SRAM experiments target vision models on microcontrollers, cited here as background for memory-constrained on-device training)*.
- **Contribution Analysis (贡献分析)**: Automatically determines the sparse update scheme by estimating which parameters (weights/biases) contribute most to downstream accuracy under a fixed memory budget.

*Figure: Vote Distribution of different LLM deployment strategies in Personal LLM strategies*

![image-on-device-2](/images/posts/image-on-device-2.png)

### Motivations and Core Evaluation Metrics

Key concerns driving on-device deployment over pure cloud inference:
- High latency of remote LLM services;
- Privacy risk of transmitting personal data to the cloud;
- Monetary cost of cloud-based LLM services.

Core operational metrics:
- **First-token latency (TTFT, Time-to-First-Token)**: Time from receiving the input prompt until the first output token arrives *(as opposed to end-to-end request latency, measured until the final output token arrives)*.
- **Inference speed**: Autoregressive generation throughput when predicting the next token conditioned on all previous tokens.
- **Memory footprint**: Active RAM/VRAM consumed during model execution.
- **Storage & energy**: On-disk model storage footprint and energy consumed during inference.

---

## 2. Efficient Architectures for On-Device LLMs

### Architectural Design Principles and Innovations

Designing language models for mobile and edge deployment relies on several core architectural strategies:

1. **Parameter sharing**: Reusing weights across different parts of the LLM to shrink total parameter count.
2. **Modular architectures**: Decomposing the LLM into smaller independent components that can run selectively or in parallel.
3. **Compact representations**: Reducing memory footprint via quantization, pruning, and low-rank structures.

![image-on-device-3](/images/posts/image-on-device-3.png)

Key research directions summarized in the survey:
- **Model Compression and Parameter Sharing (模型压缩和参数共享)**
- **Collaborative and Hierarchical Model Approaches (协作和分层模型方法)**
- **Memory and Computational Efficiency (内存和计算效率)**
- **Mixture-of-Experts (MoE) Architectures**: Leveraging sparse activation and dynamic routing to scale capacity under edge compute budgets.
- **General Efficiency Improvements**: e.g., *Any-Precision LLM* deploys multiple bit-widths in a single memory-efficient representation.

---

## 3. Model Compression and Optimization Techniques

Four primary compression families trade minimal accuracy for major memory and latency gains: **quantization**, **pruning**, **knowledge distillation**, and **low-rank factorization**.

- **Quantization**: Maps high-precision floating-point weights and activations into lower bit-width integers.
  - **Post-Training Quantization (PTQ)**: Applied after training without retraining—faster and cheaper than QAT. Includes **weight-only quantization** and **weight–activation co-quantization**.
  - **Quantization-Aware Training (QAT)**: Simulates quantization constraints directly during training so the model adapts natively to lower precision.
- **Pruning (剪枝)**: Selectively removes weights or neurons to reduce complexity.
  - **Structured Pruning**: Removes entire channels, filters, or layers, yielding regular memory access patterns amenable to hardware acceleration.
  - **Unstructured Pruning**: Removes individual weights for finer granularity and higher theoretical compression, producing sparse matrices.
  - **Contextual Pruning**: Dynamically prunes weights or neurons conditioned on the current input context or task.
- **Knowledge Distillation (KD)**: Transfers capabilities from a large teacher model to a compact student model.
  - **Black-box KD**: Student learns solely from teacher outputs without access to internal parameters or states.
  - **White-box KD**: Student accesses teacher internal representations/logits for richer supervision.
- **Low-Rank Factorization (LRF)**: Decomposes large weight matrices into lower-rank factors to cut parameters and compute.

---

## 4. Future Directions and Open Challenges

![image-on-device-4](/images/posts/image-on-device-4.png)

### Adaptive Edge–Cloud Collaboration (自适应边云协作)

- **Advanced caching and request analysis**: Vector database caching, feature extraction for diverse LLM requests (Yao et al., 2024c), and uncertainty-guided token sampling to trim edge–cloud transmission (Wang et al., 2024a).
- **Intelligent scheduling and resource allocation**: Personalized inference scheduling (Yao et al., 2024c), adaptive resource allocation across heterogeneous infrastructures (Yang et al., 2024c), and batch-size-aware workload partitioning (Zhang et al., 2024b).
- **Efficient knowledge transfer and compression**: Adapter-based distillation for multimodal LLMs (Zhang et al., 2024f), dynamic quantization across architectures, and adaptive weight-update compression (Wang et al., 2024a).
- **Hybrid runtime optimization**: Adaptive control mechanisms for token-level collaboration (Yang et al., 2024c) and constraint-satisfaction pipelining to cut hybrid edge–cloud latency (Hao et al., 2024; Zhang et al., 2024b).

### Multi-Modal and Cross-Modal Learning

- Efficient multi-modal processing and compression techniques;
- Enhanced cross-modal knowledge transfer and adaptation;
- Expanded modality coverage and unified multi-modal understanding.

### Resource-Efficient Solutions

- Co-designed model compression and execution algorithms exploiting model sparsity;
- **Energy-aware training and deployment strategies** (Bai et al., 2024) and adaptive parameter-efficient fine-tuning balancing security, energy efficiency, and accuracy on edge devices (He et al., 2024).

### Scalability and Deployment Optimization

- **Dynamic resource allocation and load balancing** for distributed LLM inference across heterogeneous edge devices (Yang et al., 2024c; Wilkins et al., 2024);
- **Collaborative latency/throughput optimization** via model sharding (模型分片) and pipelined inference (流水线推理) (Zhang et al., 2024b; Dhar et al., 2024);
- **Multi-version model lifecycle management** across constrained edge fleets and reusable cyber-infrastructure for reproducibility (Wolf et al., 2019; Lhoest et al., 2021; Deng et al., 2019);
- **Edge co-design** spanning dynamic sparse tree optimization (Luk et al., 2024), adaptive bit-width execution, and energy-aware hardware–software co-design.

---

## Quick Self-Check

1. **What are the three primary motivations for deploying LLMs on-device rather than purely in the cloud?** Lower latency (avoiding remote round trips), stronger personal data privacy, and reduced cloud inference costs.
2. **How do PTQ and QAT differ in compression workflow?** PTQ quantizes a model after training without retraining (faster, lower cost), whereas QAT models quantization noise during training for better low-bit accuracy.
3. **Why is structured pruning more hardware-friendly than unstructured pruning?** Removing whole layers, channels, or filters preserves dense, regular memory access patterns instead of irregular sparse matrices.
