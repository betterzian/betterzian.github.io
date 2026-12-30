---
name: personal-blog-updater
description: >-
  Distill learning notes, imported documents, papers, and multi-turn AI study
  conversations into structured, mathematically rigorous technical blog posts
  for betterzian.github.io (Astro 5 + KaTeX). Use when the user shares study
  materials or AI chat transcripts and asks to update, organize, enrich, merge
  into, or commit posts to their personal homepage blog (例如：更新个人主页博客、
  把学习笔记/AI 对话整理成博客、合并补充到现有博客文章、清理 [补] 审阅标注等).
---

# Personal Blog Updater (`betterzian.github.io`)

Transform the user's learning notes, imported documents, and multi-turn AI study
conversations into polished, well-categorized blog posts in
`betterzian/betterzian.github.io`, directly applying edits, validating the
build, committing locally, and reporting a structured summary + diff.

Read the two reference docs as needed during execution:
- Blog architecture, schema, taxonomy, cross-links & rendering rules:
  [blog-architecture-and-taxonomy.md](./references/blog-architecture-and-taxonomy.md)
- Cognitive restructuring, dual-tone style, `[补]` tagging & rigor rules:
  [writing-and-distillation-guide.md](./references/writing-and-distillation-guide.md)

---

## Core Design Principles

1. **Dual-Tone Writing（双轨写作风格）**:
   - **Main learning material（主干学习内容）** → Complete, systematic,
     tutorial-grade teaching (clear motivation, full formalism, intuitive
     analogies, worked examples/formulas, smooth transitions).
   - **User's follow-up questions（追问内容）** → Concise, high-density
     personal knowledge-base style (answer first, sharp trade-offs, zero fluff).
2. **Cognitive Order & Refined Phrasing, Never Raw Chat Logs（按认知顺序重构，绝不照搬原始提问）**:
   - Extract all knowledge points and repeated follow-ups from AI chat logs,
     deduplicate overlaps, strip conversational filler, and reorganize into the
     optimal learning progression.
   - **Never copy the user's raw questions verbatim.** Distill every follow-up
     to its sharpest conceptual core: prefer **crisp declarative statements
     （陈述句）** for section headings and main-body explanations, and retain a
     heavily distilled short question only when the tension of a question helps
     frame a counter-intuitive puzzle (or inside the closing `自查清单`).
   - Weave main-thread follow-ups directly into the body flow; spotlight
     especially counter-intuitive or "aha!" follow-ups using styled Markdown
     callouts (`> **反直觉辨析**：...`) or dedicated contrast subsections.
3. **Lightweight Fact-Check Tagging（AI 补充内容轻量标 `[补]`）**:
   - Whenever you proactively add background explanations, derivations,
     formulas, numeric examples, or comparisons not present in the user's
     source material, mark them lightly with `[补]` so the user can audit for
     accuracy and later remove the tags cleanly.
4. **Direct Edit & Local Commit（直接改盘 + 本地校验 + 直接 Commit）**:
   - Do not stall waiting for an outline approval before editing. Apply the
     updates directly to the local repo, validate, `git commit` only the
     touched blog/taxonomy files, and present the change summary, `[补]` audit
     list, and diff. **Never `git push`** unless explicitly asked.

---

## Workflow

### Step 1: Verify Workspace & Scan Live Blog Inventory

1. Verify the active workspace is the `betterzian.github.io` Astro repository
   (check for `astro.config.mjs`, `src/content.config.ts`,
   `src/data/blogTaxonomy.ts`, and `src/content/blog/`). If the current
   workspace is not the blog repository, ask the user to open or specify the
   blog repo path before editing.
2. Read the **live** `src/data/blogTaxonomy.ts` to get the up-to-date
   two-level taxonomy (`category` → `subcategory` + ordering).
3. Scan the frontmatter (`title`, `description`, `category`, `subcategory`,
   `series`, `tags`) of existing posts under `src/content/blog/**/*.md` to map
   current coverage and identify merge candidates and cross-link targets.

### Step 2: Digest Sources & Decide Merge vs. New Post

1. Read all provided sources: direct user notes, imported `.md`/`.txt`/`.pdf`
   documents, code snippets, and multi-turn AI learning transcripts.
2. Extract:
   - Core topics, frameworks, formulas, architectures, and concrete numbers.
   - Every user follow-up / repeated questioning thread (high signal: indicates
     real conceptual hurdles or subtle system trade-offs).
   - Gaps where a brief example, derivation, or diagram is needed for clarity
     (mark these additions with `[补]` in Step 3).
3. Deduplicate repeated content across inputs and against existing blog posts.
4. **Decide placement (Merge vs. Create)**:
   - **Merge / enrich existing post(s)** when the new material deepens an
     existing article's scope, adds a follow-up breakdown, adds a variant/case
     study, or resolves misconceptions already adjacent to that post:
     - **Never rename existing `.md` file paths** (preserves URLs, internal
       links, and Giscus `blog/${post.id}` comment bindings).
     - Keep the original `date` unless the user asks to bump it.
     - Insert new content at the pedagogically best spot (not blindly appended
       to the bottom); renumber `## 一、/二、...` headings cleanly.
     - Sync frontmatter (`title` if scope expanded, `description`, `tags`),
       opening `> **一句话速览**`, closing `## 自查清单`, and add bidirectional
       cross-links where relevant.
   - **Create new post(s)** when the material forms a standalone cohesive unit:
     - Map to an existing `category` + `subcategory` from
       `src/data/blogTaxonomy.ts` whenever appropriate.
     - Place under the matching folder with lowercase English `kebab-case`
       filename (see
       [blog-architecture-and-taxonomy.md](./references/blog-architecture-and-taxonomy.md)).
     - Only create a new `category` or `subcategory` when a genuinely distinct,
       systematic topic area emerges—and **simultaneously register its
       bilingual (`zh` & `en`) `label`, `desc`, and `order` in
       `src/data/blogTaxonomy.ts`**.

### Step 3: Restructure, Draft & Rigor-Check Content

Follow [writing-and-distillation-guide.md](./references/writing-and-distillation-guide.md)
strictly:

1. Build each post around the site's editorial structure:
   - Valid YAML frontmatter matching `src/content.config.ts` (`tags` must not
     repeat `category` or `subcategory`).
   - Opening `> **一句话速览**：...` followed by `---`.
   - Pedagogical body starting at `##` (`## 一、...`, `### 1. ...`) with ASCII
     diagrams (` ```text `), KaTeX equations (`$...$` / `$$...$$`), worked
     examples / real-model quantitative accounting, and Markdown comparison
     tables.
   - Counter-intuitive follow-ups highlighted via `>` callouts or concise
     contrast subsections.
   - Closing `## 自查清单（半年后回看 30 秒激活记忆）` (3–8 crisp Q&A items).
2. Tag every AI-proactively-added explanation, formula derivation, toy example,
   or comparison lightly with `[补]` (do not tag mere phrasing polish or
   reordering of the user's own source material).
3. Run the technical & formatting rigor pass:
   - Verify every arithmetic calculation, matrix dimension, and unit
     (`KiB/MiB/GiB` vs `kB/MB/GB`, `FLOPs` vs `FLOP/s`).
   - Distinguish **实测** vs **模型估算** vs **仿真验证** accurately.
   - Verify relative cross-links (`../slug/`, `../../subdir/slug/`) work on
     both `/blog/` and `/zh/blog/` routes.
   - Ensure headings are TOC-safe (`depth 1–3`, inline `$...$` only, no `$$`).

### Step 4: Write Files, Validate Build & Commit Directly

1. Directly create/edit the Markdown file(s) (and `src/data/blogTaxonomy.ts`
   if taxonomy was extended).
2. Validate before committing:
   - Confirm YAML frontmatter parses cleanly and matches `src/content.config.ts`.
   - Confirm all relative cross-links point to existing `.md` files under
     `src/content/blog/`.
   - Confirm balanced KaTeX `$` / `$$` delimiters and clean Markdown syntax.
   - If `node_modules/` exists in the repo, run `npm run check` and
     `npm run build` to verify zero Astro, TypeScript, or KaTeX errors.
3. Commit directly:
   - Run `git status --short` first and stage **only** the files created or
     modified for this blog update (`git add <explicit-paths>`). Never blindly
     stage unrelated dirty files.
   - Commit with a concise, descriptive message matching the repository's
     history (e.g., `Add <topic> study notes & enrich <existing> post`).
   - **Do NOT run `git push`** unless the user explicitly asks to push.

### Step 5: Report Summary, `[补]` Audit List & Diff

In your reply to the user, provide:
1. **变更摘要**：列出新建/修改的文件路径、所属二级分类（`category / subcategory`）、合并或新建理由、以及更新的站内互链。
2. **`[补]` 审阅清单**：逐条列出本次 AI 主动补充的知识点/公式/示例及其所在文章与章节，方便用户快速核验防错（提示用户审阅无误后可随时指令一键清除 `[补]` 标记）。
3. **校验与 Commit 记录**：`npm run check` / `npm run build` 结果、commit hash 与 commit message（明确说明尚未 push）。
4. **变更 Diff**：展示 `git show --stat` 以及关键内容 diff（对修改现有文章给出精确 diff；对大篇幅新文给出结构目录与核心新增 diff 预览）。

---

## Follow-Up Mode: Cleaning `[补]` Tags After User Review

When the user reviews a commit and asks to remove `[补]` tags (optionally with
corrections to specific supplemented points):
1. Apply any requested factual or wording corrections.
2. Remove only the `[补]` markers (without damaging surrounding punctuation,
   bolding, or KaTeX math).
3. Re-run validation (`npm run check` / `npm run build` if available), commit
   only the updated files (e.g., `Finalize <topic> post and remove review tags`),
   and show the clean diff.
