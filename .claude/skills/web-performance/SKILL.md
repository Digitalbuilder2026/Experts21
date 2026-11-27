---
name: web-performance
description: "Web performance for school Chromebooks and Wi-Fi: payload budgets, Lighthouse, caching, compression, lazy loading. Use when adding assets, dependencies or data files, or when checking speed."
---

# Web performance

## Budgets
- Initial JS ≤ 150 KB gzip. Initial data before first interaction ≤ 300 KB (vocab + neighbors for the default model).
- Vectors are lazy-loaded: int8 (~0.66 MB) by default; float32 (~2.6 MB) only if parity mode is selected.
- Transformers.js and the MiniLM model (~23 MB) load only on the Search tab, with a progress indicator.
- Lighthouse mobile: Performance ≥ 90, LCP < 2.5 s, CLS < 0.1, INP < 200 ms.

## Techniques
- Immutable caching for `/data/v{N}/*` (versioned paths), and hashed asset filenames (Vite does this).
- Netlify serves brotli and gzip. Check that `.bin` files are compressed, or pre-compress them.
- Run the vector math in a Web Worker; transfer the buffers.
- Code-split the views; preload only the default view's data.

## Process
Run Lighthouse CI on the Deploy Preview for each PR touching `src/` or `public/data/`. Report the regressions against the budgets above, with the file that caused them.
