# betterzian.github.io

Personal homepage & digital garden of **Zian Yuan**, built with **Astro**, Vanilla CSS, KaTeX, and GitHub Actions.

> **Legacy backup**: The previous Jekyll (`academicpages`) site is safely preserved on the `legacy-jekyll` branch.

## Features

- **Warm Digital Garden Aesthetic**: Warm Stone light theme + Warm Espresso dark theme (auto-detects system preference, zero-flash toggle) with editorial Serif display headings (`Newsreader` / `Noto Serif SC`).
- **Full Bilingual Support (EN / 中文)**: Seamless page-level switching (`/` ↔ `/zh/`).
- **Desktop & Mobile Adaptive**: Sticky glass header, clean mobile top slide-down drawer menu, responsive tables/code/LaTeX equations.
- **Modular Display Presets**: Toggle any homepage or Digital Garden module (`essays`, `reading`, `uses`, `gallery`) in `src/config/site.ts` — layouts automatically adapt for 0, 1 (full-width feature), 2 (side-by-side), 3 (balanced trio), or 4 (2×2 grid) modules. You can also test combinations live on `/garden/` and copy the snippet directly.
- **Research & Writing Toolkit**:
  - Filterable Publications with expandable abstracts & one-click BibTeX copy
  - Global `⌘K` search across blog posts, papers, essays, reading list, and tools
  - Compile-time KaTeX math rendering, Shiki light/dark syntax highlighting with copy buttons, sticky desktop TOC & mobile collapsible TOC
  - Online CV with print-to-PDF layout (or static `public/cv.pdf` download)
  - Giscus comments (GitHub Discussions) with live theme & language sync

## Quick Customization Guide

1. **Profile, Chinese Name, News, CV PDF, Module Switches, Giscus**: Edit `src/config/site.ts`.
2. **Publications**: Edit `src/data/publications.ts`.
3. **Education & Project Experiences**: Edit `src/data/experiences.ts`.
4. **Reading List, Uses/Toolbox & Gallery Photos**: Edit `src/data/garden.ts` (put photos in `public/images/garden/`).
5. **Add Technical Blog Posts**: Drop a `.md` file into `src/content/blog/` (put images in `public/images/posts/`).
6. **Add Life Essays**: Drop a `.md` file into `src/content/essays/`.

## Local Development

```bash
npm install
npm run dev
npm run build
```

## GitHub Pages Deployment

In GitHub repository **Settings → Pages → Build and deployment**, set **Source** to **GitHub Actions**. Every push to `main` automatically builds and deploys via `.github/workflows/deploy.yml`.
