# Writing, Knowledge Distillation & Rigor Guide

This guide defines how to transform raw study notes, imported documents, and
multi-turn AI learning conversations into blog articles that match the exact
voice, depth, and rigor of `betterzian.github.io`.

---

## 1. Processing Multi-Source Inputs & AI Study Transcripts

The user's inputs often combine:
- Spoken/typed learning takeaways from chat.
- Imported docs (book notes, paper summaries, slides, code/lab results).
- Multi-turn AI Q&A transcripts where the user repeatedly asks follow-up
  questions ("为什么这样？" "那反过来行不行？" "那岂不是会冲突？").

### Extraction & Deduplication Protocol
1. **Strip chat noise**: Remove greetings, meta-confirmations ("好的", "太棒了",
   "继续"), repetitive restatements, and dead-end tangents unless a wrong turn
   illustrates an important misconception.
2. **Identify the Core Spine vs. Follow-Up Threads**:
   - **Core Spine（主干学习内容）**: Fundamental concepts, architecture,
     definitions, theorems/equations, standard workflows, and system designs.
   - **Follow-Up Threads（用户追问内容）**: Repeated questioning chains, edge
     cases, "what-if" challenges, mental-model clashes, and terminology traps.
     These are **high-value gold**—never drop them, because they capture the
     exact conceptual friction points the user cared most about!
3. **Never mirror chronological chat order**:
   - In a real study chat, the user might jump from a late-stage optimization
     back to a basic matrix dimension question, then ask about an edge case,
     then circle back to a formula.
   - **Re-sequence everything into the best pedagogical learning order**:
     1. **问题动机与核心直觉**（Why does this problem exist? What breaks under
        the naive approach?）
     2. **基础概念与精确定义**（Clear notation, shapes/dimensions, ASCII
        structure/dataflow diagram）
     3. **核心机制与数学推导**（Rigorous KaTeX equations, step-by-step logic）
     4. **具体举例与定量算账**（Small hand-worked toy numbers + real-world
        model/system parameters + comparison table）
     5. **进阶演进、边界条件与反直觉辨析**（Deep follow-ups, design
        trade-offs, misconceptions & terminology traps）
     6. **自查清单**（30-second active-recall Q&A at the end）

---

## 2. Dual-Tone Style Specification（双轨写作风格）

Balance the two voices intentionally within every article:

### A. Main Learning Material → Systematic Tutorial（完整体系化教学）
- Assume a technically capable reader who wants a **complete, self-contained
  mental model** without jumping to external textbooks for missing steps.
- Define symbols and tensor/matrix dimensions explicitly before plugging them
  into equations.
- Pair intuition/analogy (e.g., clock hands for RoPE, assembly-line pipeline
  for DMA prefetching) with exact mathematical or hardware mechanisms.
- Use smooth narrative transitions connecting one section to the next so the
  article reads as a cohesive treatise rather than disconnected bullet dumps.
- Include concrete worked examples (e.g., 3×4 toy matrix, real hyperparameters
  like Llama-3-8B / Qwen3-8B / DeepSeek V4 / Kimi K3) and structured Markdown
  comparison tables.

### B. User's Follow-Up Questions → Concise Personal Knowledge Base（精炼个人知识库）
- For content originating from the user's 追问 (follow-up questions):
  - **Never copy raw conversational questions verbatim.** Strip colloquial
    phrasing, chat context, and rambling clauses; distill each follow-up down
    to its sharpest technical core.
  - **Prefer declarative statements（优先改写为陈述句）**:
    - For headings and main-thread explanations, rewrite questions into crisp
      declarative titles/statements so the article reads like a polished
      reference rather than a chat transcript, and keeps the sidebar TOC clean.
    - Keep a short, distilled interrogative form **only** when the question
      itself creates useful cognitive tension (e.g., a counter-intuitive trap
      in a callout box) or in the closing `自查清单` active-recall list.
    - *Before (raw chat)*: “既然每层都要现算路由重选专家，为了省显存非活跃专家不在显存里，那等路由拍板再去搬权重，流水线岂不是卡死？能不能提前选下一层甚至下下层的专家？”
    - *After (declarative heading)*: `### 卸载场景的流水线破局：提前 1 层路由与投机预取（为何止步于 1 层）`
    - *Before (raw chat)*: “共享专家是不是就是一个不可绕开的稠密 FFN 层？”
    - *After (declarative body)*: **共享专家的本质是不可绕开的常开稠密 FFN 分支**，算子与公式与常规 SwiGLU 完全一致，同时带来算法防冗余与系统通信掩盖双重红利。
  - **Lead with the conclusion** ("**核心结论：...**" / direct declarative
    claim) with high information density and zero padded filler.
  - Explicitly state the hidden assumption or misconception being corrected.
- **Placement rules for follow-ups**:
  - **Main-thread follow-ups（主干追问）**: Rewrite as clean declarative
    knowledge points and integrate seamlessly into the corresponding tutorial
    section where that concept naturally arises (e.g., fold `nn.Linear`'s
    `(d_out, d_in)` storage layout directly into the Token matrix section
    rather than dumping Q&As in an appendix).
  - **Counter-intuitive / "Aha!" follow-ups（特别反直觉的追问）**: Spotlight
    visually so they jump out during future review using either:
    1. A dedicated **callout blockquote** (`>`) with a declarative takeaway
       title or a tightly distilled one-line question:
       ```markdown
       > **反直觉辨析：V4.1 的“编码器”是单向的，且绝不可改为双向**
       > 这里的“编码器 / 解码器”是按“谁生产共享全局 KV、谁消费共享全局 KV”的系统职责划分的。
       > Decode 阶段每生成一个新 Token 仍需穿过前 20 层追加共享 KV；若做成双向，每吐 1 字就会令全部历史 KV 作废重算。
       ```
    2. Or a focused **contrast subsection / trap table**
       (`### 边界辨析：为何预取止步于提前 1 层` or `## N、高频避坑：同名异义的...`)
       when the follow-up requires a diagram, formula, or multi-row comparison
       table.

---

## 3. Article Anatomy Template

Match the proven layout of existing `betterzian.github.io` notes:

```markdown
---
title: "主题名称：核心机制、关键演进与底层拆解"
date: YYYY-MM-DD
description: "1–2 句高信息密度摘要，点明核心机制、定量算账、对比对象与关键结论。"
category: "AI Infra"
subcategory: "模型架构与注意力"
series: "AI Infra 学习笔记"
lang: "zh"
tags:
  - "核心技术词1"
  - "核心技术词2"
---

> **一句话速览**：用 2–3 句话高度浓缩全文核心洞察与主线逻辑，读者 15 秒掌握骨架。

---

## 一、从痛点出发：问题动机与基础模型

（完整体系化教学：背景、精确定义、ASCII 数据流图、核心公式）

### 1. 子概念与具体举例

（配合手算小例子或真实系统参数算账）

> **反直觉辨析：用精炼陈述句点明核心反转（仅在强反差时保留极简疑问）**
> （精炼个人知识库风：结论先行、直击误区与本质约束，绝不照搬原始对话口语提问）

---

## 二、核心机制与定量算账

（对比表格、公式推导、边界条件；AI 主动补充的内容轻标 `[补]`）

---

## 自查清单（半年后回看 30 秒激活记忆）

1. **核心问题 1？** 一两句精准直击本质的答案。
2. **反直觉追问 2？** 一两句精准答案。
3. **关键数值/公式边界 3？** 一两句精准答案。
```

---

## 4. Lightweight `[补]` Fact-Check Tagging Rules

Because you proactively supplement missing formulas, background, toy examples,
or extensions to make the tutorial complete, **mark every AI-added piece
lightly with `[补]`** so the user can audit against hallucinations quickly.

### What MUST be tagged with `[补]`
- Background concepts or prerequisites not mentioned in the user's input or
  imported documents.
- Formulas, step-by-step derivations, or dimension checks added by you.
- Worked numeric examples, hardware/model parameter calculations, or analogies
  invented/added by you.
- Additional papers, model comparisons, edge cases, or trade-offs you brought
  in to complete the picture.

### What does NOT need `[补]`
- Reordering, deduplicating, polishing wording, or structuring ideas that
  already came from the user's input or imported docs.
- Converting the user's raw formulas/tables into clean KaTeX/Markdown.

### Tag Formatting Conventions (clean rendering + easy removal)
- **Inline brief addition**: append `（[补]）` at the end of the added sentence
  or clause.
- **Added bullet point**: start with `- **[补] 要点标题**：...`
- **Added callout box**: start with `> **[补] 补充说明 / 直观举例**：...`
- **Added subsection or table**: include `[补]` in the subsection heading
  (`### [补] 手算数值举例`) or bold caption above the table (`**[补] 横向对比表**`).

In your final response, always include a **`[补]` 审阅清单** listing every
supplemented item with its file and section so the user can review them in one
pass.

---

## 5. Merging & Updating Existing Blog Posts

When new material belongs inside an existing article (rather than a brand-new
post), follow this exact protocol:

1. **Read the entire existing post first** so you respect its tone, notation,
   variable names, and section hierarchy.
2. **Choose the optimal insertion point** in the cognitive flow—do not simply
   tack everything onto the end unless it is naturally the final extension.
3. **Deduplicate & synthesize**: If the existing post already mentions a point
   briefly and the new source deepens it, upgrade that paragraph/section in
   place instead of saying the same thing twice.
4. **Maintain numbering & structural consistency**:
   - Renumber `## 一、/二、/三、...` cleanly if a new top-level section is
     inserted in the middle.
   - Preserve variable notation already established in the article (e.g., `$d$`,
     `$S$`, `$n_h$`).
5. **Sync surrounding framing**:
   - Update `title` (only if the added section significantly expands the post's
     scope), `description`, and `tags` in frontmatter.
   - Keep the file path unchanged and keep `date` unchanged unless requested.
   - Update `> **一句话速览**` and `## 自查清单` so the opening summary and
     closing recall questions cover the new content too.
6. **Add bidirectional cross-links** if the update connects strongly to another
   existing post (e.g., adding a short callout + relative link in the companion
   article).

---

## 6. Technical Rigor & Anti-Error Checklist

Before finalizing any post, audit every item below (derived directly from real
technical fixes in this blog's history):

- [ ] **Provenance honesty**: Never label analytical calculations or discrete
      simulator runs as **"实测"**; distinguish **模型估算**, **仿真验证**,
      and **真机实测** accurately.
- [ ] **Arithmetic & dimension check**: Recompute every concrete number, ratio,
      percentage, and matrix multiplication shape (`(m, k) × (k, n) → (m, n)`).
- [ ] **Unit precision**:
  - Use `KiB / MiB / GiB` for base-2 ($1024^n$) and `kB / MB / GB` for base-10
    ($1000^n$) when computing exact KV Cache / memory bytes.
  - Distinguish `FLOPs` (total operations) vs `FLOP/s` (throughput rate), and
    `B` (bytes) vs `b` / `bit` (bits).
- [ ] **Accurate claims & caveats**:
  - Do not overclaim statistical significance from tiny metric differences.
  - Do not turn empirical rules of thumb into absolute mathematical laws
    without stating assumptions/scope.
  - When citing papers or models, verify venue, year, arXiv ID, or exact model
    variant; if uncertain, flag with `[补]` and state the caveat rather than
    guessing a URL or citation.
- [ ] **Markdown & KaTeX cleanliness**:
  - No stray copy-pasted italic variables (`n*n*`), broken table pipes, or
    unbalanced `$` / `$$`.
  - Headings start at `##`, no `$$` in headings, and all relative cross-links
    resolve to real files under `src/content/blog/`.
