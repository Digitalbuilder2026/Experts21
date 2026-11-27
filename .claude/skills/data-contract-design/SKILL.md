---
name: data-contract-design
description: "Define the versioned data contract between the Python pipeline and the React app: file names, JSON schemas, binary layouts. Use when adding or changing any file in public/data or code that reads it."
---

# Data contract

Path: `public/data/v{N}/{model}/`, where model ∈ `classroom`, `cleaned`, `classroom-10ep`. Shared files go in `public/data/v{N}/shared/`.
**Bump `v{N}` for any breaking change.** Old versions stay until the app no longer reads them.

| File | Format |
|---|---|
| `vocab.json` | `[{"w":"natasha","display":"Natásha","count":1213}]`, where index = row in the vectors |
| `vectors.f32.bin` | little-endian Float32, row-major, N×100, **L2-normalized** |
| `vectors.i8.bin` + `vectors.i8.json` | Int8 row-major + `{"scale":s}`; value ≈ int8 × s |
| `neighbors.json` | `{"w":[[idx,score],… top 20]}` |
| `pca2d.json` | `{"words":[idx…],"xy":[[x,y]…],"explained":[r1,r2]}` |
| `model-meta.json` | params, seed, corpus stats, library versions, git SHA, created |
| `parity.json` | expected neighbors and scores for the tests (Classroom only) |
| `shared/passages/b{N}.json` | `{"s":{"id":"text"},"idx":{"word":[ids]}}` |
| `shared/characters.json`, `shared/emotion.json` | see `ner-and-alias-resolution` and `sentiment-and-emotion-analysis` |

## Rules
- The schema doc lives in `public/data/v{N}/schema.md`, written by the pipeline, and is the single source of truth.
- TypeScript types in `src/lib/contract.ts` mirror the schema. Check them with a Vitest test that loads the real files.
- Numbers in JSON are rounded to 4 decimals. Sorting is deterministic (ties broken alphabetically).
