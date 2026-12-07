# VIS HOME — betterzian.github.io

Personal homepage of **Zian Yuan** (`VIS HOME · For better.`), built with **Astro**, Vanilla CSS, KaTeX, and GitHub Actions.

> **Legacy backup**: The previous Jekyll (`academicpages`) site is preserved on the `legacy-jekyll` branch.

## Features

- **Warm Editorial Design + Dual-Pool Random Klee Wallpapers**: Warm Stone light theme & Warm Espresso dark theme with editorial Serif display headings, paired with separate HD WebP wallpaper pools for Desktop (`public/images/bg/desktop/`, 4 images) and Mobile (`public/images/bg/mobile/`, 4 images). Picks a fresh random image on each refresh without immediate repeats, includes a **Pure Mode** toggle switch and a **Shuffle** button, and hides automatically when exporting CV to PDF.
- **Full Bilingual Support (EN / 中文)**: Mirrored routes (`/` ↔ `/zh/`) for Home, Publications, Experiences, Blog, Life & More, and CV.
- **Complete Academic Publications & BibTeX**: All 5 publications updated with verified venues, DOIs, ISSNs, expandable abstracts, one-click BibTeX copy, per-paper `.bib` download, and one-click Export All `.bib`.
- **Modular Adaptive Layouts**: Toggle any section or Life sub-module (`essays`, `reading`, `uses`, `gallery`) in `src/config/site.ts` — layouts adapt automatically for 0, 1 (full-width), 2 (side-by-side), 3 (balanced trio), or 4 (2×2 grid) modules.
- **Technical Reading Experience**: Global `⌘K` search, compile-time KaTeX math, Shiki light/dark code blocks with copy buttons, sticky desktop TOC & mobile collapsible TOC, Giscus comments.

## Quick Customization Guide

1. **Brand, Profile, Background Pools & Opacity, News, Module Switches, Giscus**: Edit `src/config/site.ts`.
2. **Add/Remove Wallpapers**: Drop 16:9 images in `public/images/bg/desktop/` or 9:16 images in `public/images/bg/mobile/` and list them in `SITE_CONFIG.background`.
3. **Publications & BibTeX**: Edit `src/data/publications.ts`.
4. **Education & Project Experiences**: Edit `src/data/experiences.ts`.
5. **Reading List, Toolbox & Gallery Photos**: Edit `src/data/garden.ts` (put photos in `public/images/garden/`).
6. **Add Blog Posts / Essays**: Add `.md` files in `src/content/blog/` or `src/content/essays/`.

## Local Development & Deployment

```bash
npm install
npm run dev
npm run build
```

Push `main` to GitHub and select **Settings → Pages → Source: GitHub Actions** to deploy automatically via `.github/workflows/deploy.yml`.
