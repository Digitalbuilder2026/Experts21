---
name: react-vite-typescript
description: "Conventions for the React 18 + Vite + TypeScript app: structure, URL state, lazy tabs, data loading. Use when writing or reviewing frontend code in src/."
---

# React + Vite + TypeScript conventions

## Structure
```
src/
  main.tsx, App.tsx            app shell, ModelSwitch, tabs
  components/                  one folder per component (Component.tsx + Component.test.tsx)
  views/                       Neighbors, Compare, Analogy, Map, Characters, Emotion, Search (lazy)
  lib/contract.ts              types mirroring public/data/v{N}/schema.md
  lib/vectors.ts, analogy.ts, pca.ts
  lib/urlState.ts              read/write query params
  workers/vectors.worker.ts
  styles/tokens.css            from Claude Design
```

## Rules
- TypeScript `strict`; no `any` in `lib/`.
- **URL is the state:** `w`, `cmp`, `a`,`b`,`c`, `set`, `tab`, `model`, `book`. Every view restores from the URL, which makes links shareable.
- Lazy-load heavy views with `React.lazy` (Characters, Emotion, Search). Load the data per view, not at startup.
- Data fetches go through a single `lib/data.ts` that caches by URL and versions by `v{N}`.
- Accent-insensitive search: normalize input with NFD and strip marks, then match `vocab.w`. Display `vocab.display`.
- No secrets and no `VITE_*` variables holding secrets. The only backend is `/api/explain`; the browser never sees `ANTHROPIC_API_KEY` (a unit test fails if `src/` mentions it).
- Scripts: `npm run dev`, `npm run build` (→ `dist/`), `npm run test` (Vitest), `npm run e2e` (Playwright).
