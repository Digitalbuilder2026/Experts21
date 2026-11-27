---
name: semantic-search
description: "Contextual semantic passage search: sentence embeddings (all-MiniLM-L6-v2), passage index, in-browser query embedding with Transformers.js, ranking evaluation. Use when building or evaluating v1.2 semantic search."
---

# Semantic search (v1.2)

## Design
- Passages: sentences or ~3-sentence windows from `corpus-processing` (stable IDs).
- Offline: encode with `sentence-transformers/all-MiniLM-L6-v2` (384-d), normalize, store as float16 or int8 in per-Book chunks.
- Browser: load the quantized MiniLM through Transformers.js **only on the Search tab** (lazy). Embed the query (~50–200 ms), dot-product against the passage matrix in a Web Worker, return the top-20 with Book and Chapter.
- Teaching angle: show "static Word2Vec neighbors" next to "contextual passage results" for the same query.

## Size budget
About 50K passages × 384 × 1 byte ≈ 19 MB. That's too big to load at once, so split into per-Book chunks loaded on demand, or keep only paragraph windows. Agree the budget with `web-performance`.

## Evaluation
Build 30 queries with expected passages (with `literary-text-expertise`). Report Recall@10 and MRR. Compare against a keyword (BM25) baseline.

## Licensing
MiniLM is Apache-2.0. Record it in NOTICE (see `copyright-and-license-review`).
