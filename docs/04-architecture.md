# 04: Architecture

## 1. Decision: static-first, with the math in the browser
```
 Python (local or GitHub Actions)              Netlify (CDN)                      Browser
 ─────────────────────────────────             ─────────────────                  ───────────────────────────
 pg2600.txt ─► clean ─► train (gensim) ─►      /data/*.json, *.bin   ───────►     load vectors (lazy, cached)
             NER / network / passages ─►       static SPA (Vite build)            cosine top-k, analogy, PCA coords
                                               /api/* Netlify Functions (TS) ◄──  optional LLM explain / ask
```
**Why:** Netlify Functions support only TS, JS and Go (no Python), and the model is tiny. Precomputing gives zero cold starts,
free hosting, and offline-capable pages. A Python serverless backend (Render, Fly, HF Spaces) is **not needed** for v1.

## 2. Recommended stack
| Layer | Choice | Reason |
|---|---|---|
| Build | **Vite + TypeScript** | Fast; static output in `dist/`; Netlify detects it |
| UI | **React 18** (or Svelte if the design handoff prefers it) | Claude Design handoffs usually target React; easy for agents |
| Charts | **D3** (scatter, heatmap, force graph) or Observable Plot | Full control and accessibility hooks |
| Styles | CSS variables from the design tokens (+ optional Tailwind) | Matches `/design-sync` |
| State | URL query params (`?w=war&cmp=peace&tab=compare`) | Shareability (an ICP requirement) |
| Tests | Vitest (math utilities) + Playwright (smoke and a11y with axe) | Required to verify against the notebook numbers |
| Pipeline | Python 3.12, gensim ≥ 4.3, nltk, spaCy (NER), numpy, scikit-learn | Same as the notebook |

## 3. Data artifacts (output of `05-data-pipeline.md`)
| File | Content | Approx. size |
|---|---|---|
| `vocab.json` | `[{w, display, count}]` sorted by index | ~150 KB |
| `vectors.f32.bin` | Row-major Float32Array, **L2-normalized**, N×100 | 6,581×100×4 ≈ **2.6 MB** (gzip ~2.3 MB) |
| `vectors.i8.bin` + `scale` | Int8-quantized alternative | ≈ **0.66 MB** (cosine error < 0.01, but verify) |
| `neighbors.json` | Precomputed top-20 neighbors per word | ~1.5 MB; optional, makes the first paint instant |
| `pca2d.json` | Global PCA coordinates for the top ~2,000 content words | ~60 KB |
| `passages.json` | Sentence-level index for the "Why?" drawer (word → sentence IDs) plus the sentences | 3–4 MB; split into chunks by Book |
| `characters.json` | Nodes (aliases, counts) + edges (co-occurrence per Book) | ~100 KB |
| `model-meta.json` | Hyperparameters, seed, corpus stats, gensim version, git SHA | tiny |

Ship **two models** (`classroom/` reproducing the notebook, `cleaned/` from the fixed pipeline), plus optionally `classroom-10ep/` for the epoch lab.

## 4. The math in the browser (TypeScript)
- Because the vectors are normalized, cosine is a dot product. Top-k over 6.6K×100 is about 0.66M multiply-adds, which takes **under 5 ms** in plain JS.
- Analogy (gensim `most_similar(positive=[B,C], negative=[A])`, i.e. 3COSADD): `q = norm(norm(B) + norm(C) − norm(A))`, then
  rank by `dot(q, v)`, **excluding A, B and C**. This matches gensim's behavior and reproduces the notebook's numbers.
- The map for a user word set: run PCA in the browser (2 components via power iteration on a ≤ 15×100 matrix; a small
  `ml-pca` package is fine), or project onto the precomputed global PCA axes. Note in the UI that PCA on a subset differs from the notebook's plot unless the same word set is used.
- Use a Web Worker for search over the vectors so the UI thread never janks.

## 5. Parity tests (non-negotiable)
A Vitest fixture `parity.json`, produced by the Python pipeline for the classroom model, holds neighbors of war, love and prince,
war~peace, the analogy, and frequencies. The TS implementation must match the scores to ±1e-4 and the same top-5 order.

## 6. Repository layout
```
/                 README.md, netlify.toml, package.json
/docs             these research docs
/pipeline         Python: requirements.txt, build_assets.py, notebooks/ (original notebook), tests/
/data/raw         pg2600.txt (or a download script, see the R5 license note)
/public/data      generated artifacts (committed, or built in CI)
/src              app (components/, lib/vectors.ts, lib/analogy.ts, workers/)
/netlify/functions  TS functions (optional LLM features)
/tests            vitest + playwright
```
