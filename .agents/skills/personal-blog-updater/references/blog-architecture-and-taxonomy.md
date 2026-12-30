# Blog Architecture & Taxonomy Reference (`betterzian.github.io`)

This reference documents the concrete structure, schema, taxonomy, routing, and
rendering rules of `betterzian/betterzian.github.io`. Always inspect the live
repo's `src/data/blogTaxonomy.ts` and `src/content/blog/` at runtime in case
new categories, subcategories, or posts were added after this snapshot.

---

## 1. Tech Stack & Commands

- **Framework**: Astro 5 (`astro@^5.7.10`), Vanilla CSS (`src/styles/prose.css`),
  Shiki dual-theme (`vitesse-light` / `vitesse-dark`).
- **Math Engine**: Compile-time KaTeX via `remark-math` + `rehype-katex`
  (`astro.config.mjs`).
- **Bilingual Routing**: Single blog collection rendered under both:
  - English route: `/blog/<post.id>/`
  - Chinese route: `/zh/blog/<post.id>/`
- **Comments**: Giscus bound to `term="blog/${post.id}"`
  (`src/components/views/BlogPostView.astro`).
- **Search Index**: `src/data/searchIndex.ts` automatically indexes `title`,
  `description`, `category`, `subcategory` (both ZH/EN labels), `series`, and
  `tags` for every non-draft post.
- **Validation Commands**:
  ```bash
  npm run check   # astro check (TypeScript + content schema check)
  npm run build   # full static build (verifies KaTeX, routes, sitemap, RSS)
  ```

---

## 2. Frontmatter Schema (`src/content.config.ts`)

Every `.md` file under `src/content/blog/` is validated against this Zod schema:

```yaml
---
title: "文章标题"                     # required: string
date: 2026-12-17                      # required: YYYY-MM-DD (z.coerce.date())
description: "高密度摘要..."          # required: string (used in card preview, SEO, search)
category: "AI Infra"                  # recommended:一级大类 key from blogTaxonomy.ts
subcategory: "模型架构与注意力"        # recommended: 二级子类 key from blogTaxonomy.ts
series: "AI Infra 学习笔记"           # optional: series label
lang: "zh"                            # 'zh' | 'en' (default: 'zh')
tags:                                 # string[] (default: [])
  - "Tag1"
  - "Tag2"
draft: false                          # optional boolean (default: false)
---
```

### Frontmatter Best Practices
- Always explicitly set `category` and `subcategory` for all new posts (do not
  rely on legacy `SERIES_FALLBACK`).
- **Do not duplicate `category` or `subcategory` names inside `tags`** (in both
  Chinese and English). `BlogPostView.astro` strips duplicates from the article
  page, and keeping `tags` distinct keeps the blog index tag filter clean.
- Keep `tags` focused (typically 3–8 concise, reusable technical terms, e.g.,
  `"MoE"`, `"KV Cache"`, `"Roofline"`, `"CUDA Graph"`).
- Write `description` as a rich 1–2 sentence technical summary highlighting the
  exact mechanisms, derivations, or comparisons covered—it powers both cards
  and global `⌘K` search.

---

## 3. Two-Level Taxonomy & Directory Mapping (`src/data/blogTaxonomy.ts`)

`BlogListView.astro` groups and filters posts hierarchically by:
**Category（大类）→ Subcategory（子类）→ Tags（自由标签）**.

### Existing Taxonomy Snapshot

| Category (`category`) | EN Label | Order | Subcategory (`subcategory`) | EN Label | Sub Order | Recommended Directory |
| --- | --- | ---: | --- | --- | ---: | --- |
| `AI Infra` | AI Infra | 1 | `模型架构与注意力` | Architecture & Attention | 1 | `src/content/blog/ai-infra/architecture/` |
| `AI Infra` | AI Infra | 1 | `第一性原理与性能分析` | First Principles & Roofline | 2 | `src/content/blog/ai-infra/performance/` |
| `AI Infra` | AI Infra | 1 | `编译与运行时优化` | Compilers & Runtime | 3 | `src/content/blog/ai-infra/runtime/` |
| `AI Infra` | AI Infra | 1 | `推理调度与系统架构` | Serving & Scheduling | 4 | `src/content/blog/ai-infra/serving/` |
| `AI Infra` | AI Infra | 1 | `分布式训练与 RL Infra` | Training & RL Infra | 5 | `src/content/blog/ai-infra/training/` |
| `论文精读` | Paper Notes | 2 | `MLSys 2025` | MLSys 2025 | 10 | `src/content/blog/` (or `src/content/blog/papers/<venue>/`) |
| `论文精读` | Paper Notes | 2 | `前沿综述` | Systems Surveys | 11 | `src/content/blog/` (or `src/content/blog/papers/surveys/`) |
| `论文精读` | Paper Notes | 2 | `端侧模型` | On-Device LLMs | 12 | `src/content/blog/` (or `src/content/blog/papers/edge/`) |
| `理论基础` | Foundations | 3 | `博弈论` | Game Theory | 20 | `src/content/blog/` (or `src/content/blog/foundations/game-theory/`) |
| `技术随笔` | Notes | 99 | `综合笔记` | General | 99 | `src/content/blog/` |

### Taxonomy Extension Rules
1. **Prefer existing categories & subcategories** to prevent fragmented
   single-post buckets.
2. When a genuinely new systematic learning domain or subtopic arises (e.g.,
   new paper conference series, new CS/math foundation branch, or new systems
   pillar):
   - Register it in `src/data/blogTaxonomy.ts`:
     - For a new category: add an entry to `CATEGORY_META` with bilingual
       `label: { zh, en }`, `desc: { zh, en }`, and an `order` before `99`.
     - For a new subcategory: add an entry to `SUBCATEGORY_META` with bilingual
       `label: { zh, en }` and an `order` grouped cleanly with its sibling
       subcategories.
   - Otherwise, English pages fall back to raw Chinese keys and arbitrary sort
     order (`50`).

---

## 4. File Paths, Slugs & URL Stability

- Astro computes `post.id` from the file path relative to `src/content/blog/`
  without `.md`.
  - Example: `src/content/blog/ai-infra/architecture/moe-execution-routing-and-prefetching.md`
    → `post.id = "ai-infra/architecture/moe-execution-routing-and-prefetching"`
    → URLs: `/blog/ai-infra/architecture/moe-execution-routing-and-prefetching/`
    and `/zh/blog/ai-infra/architecture/moe-execution-routing-and-prefetching/`.
- **Filename convention**: lowercase ASCII English `kebab-case`, concise and
  descriptive (e.g., `kv-cache-quantization-and-eviction.md`).
- **Immutability rule**: Never rename an existing published post's file path
  when updating/merging content into it—renaming breaks existing URLs,
  cross-links in other articles, and Giscus comment threads (`blog/${post.id}`).

---

## 5. Locale-Safe Internal Cross-Links

Because every post is served under both `/blog/<post.id>/` and
`/zh/blog/<post.id>/` (with trailing slash), **always use relative links** for
cross-post references so users stay in their current language (`en` or `zh`):

| From Post Location | Target Post Location | Relative Link Format |
| --- | --- | --- |
| `ai-infra/architecture/a.md` | `ai-infra/architecture/b.md` (same folder) | `[标题](../b/)` |
| `ai-infra/architecture/a.md` | `ai-infra/runtime/c.md` (sibling subfolder) | `[标题](../../runtime/c/)` |
| `ai-infra/architecture/a.md` | `mlsys-2025-flashinfer.md` (blog root) | `[标题](../../../mlsys-2025-flashinfer/)` |
| `root-a.md` | `root-b.md` (both in blog root) | `[标题](../root-b/)` |
| `root-a.md` | `ai-infra/architecture/b.md` (root → nested) | `[标题](../ai-infra/architecture/b/)` |

Always include the trailing `/` and verify that the resolved target file exists
in `src/content/blog/`.

---

## 6. Rendering & Markdown Constraints

### Headings & TOC (`src/components/TableOfContents.astro` + `src/utils/tocHeadings.ts`)
- The page header renders `post.data.title` as `<h1>`. Start article body
  headings at `##` (e.g., `## 一、...`, `### 1. ...`, `#### ...`).
- The sticky TOC renders heading depths **1 to 3** (`#`, `##`, `###`). Keep
  `##` and `###` concise and scannable.
- The custom TOC renderer supports inline KaTeX `$...$` and inline `` `code` ``
  inside headings, as well as bold/italic. **Never put block math `$$...$$` or
  raw HTML tags inside headings.**

### KaTeX Math (`remark-math` + `rehype-katex`)
- Inline math: `$...$` (single dollar, no leading/trailing spaces inside `$`).
- Display math: `$$` on its own lines with the equation block between them:
  ```markdown
  $$
  y = \text{FFN}_{\text{shared}}(x) + \sum_{e \in \text{Top-}k(x)} g_e(x)\,\text{FFN}_e(x)
  $$
  ```
- Do **not** use `\(...\)` or `\[...\]` (not parsed by `remark-math`).
- Watch out for copy-paste artifacts from AI chats or PDFs such as `n*n*` or
  `Tb*T**b*`—always convert variables cleanly to `$n$`, `$T_b$`.
- Escape literal currency dollar signs (`\$`) in prose if another `$` appears
  in the same paragraph.

### Callout Boxes (`src/styles/prose.css`)
- This site does **not** use GitHub `[!NOTE]` or Obsidian callout plugins.
- Standard Markdown blockquotes (`>`) are styled as clean accent-bordered
  callout cards (`border-left: 3px solid var(--accent)` + soft background).
- Use bold lead-ins inside blockquotes:
  ```markdown
  > **一句话速览**：...

  > **反直觉辨析：为什么前 20 层不敢做成双向？**
  > ...

  > **[补] 直观算账举例**：...
  ```

### Tables, Code Blocks & Images
- Tables are automatically wrapped for horizontal scrolling; use right-aligned
  columns (`---:`) for numeric/metric columns.
- Use fenced ` ```text ` blocks for clean ASCII architecture / dataflow /
  pipeline diagrams (fits the site's technical aesthetic well).
- If storing local images for a blog post, place them under
  `public/images/posts/` and reference via `/images/posts/<filename>`.
