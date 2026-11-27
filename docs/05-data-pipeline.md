# 05: Data Pipeline (Python, offline)

Goal: a single command, `python pipeline/build_assets.py`, that is deterministic and turns `pg2600.txt` into everything in `public/data/`.

## Steps
1. **Read and normalize.** `open(..., encoding="utf-8")` (universal newlines handle CRLF). Keep only the text between `*** START OF` and
   `*** END OF`. Drop the title block and **table of contents** (everything before the *second* `BOOK ONE: 1805`).
2. **Segment.** Detect `BOOK …` / `FIRST EPILOGUE` / `SECOND EPILOGUE` and `CHAPTER [IVXLC]+` headings, and record
   `(book, chapter, paragraph_id)`. Join each paragraph's wrapped lines (blank lines separate paragraphs).
3. **Sentences.** `nltk.sent_tokenize` (download `punkt` + `punkt_tab`). Keep the original casing for NER and passages.
4. **Tokens for training.**
   - *Classroom model:* reproduce the notebook **exactly** (the raw file, `simple_preprocess` per line, same params). This is for parity.
   - *Cleaned model:* `simple_preprocess(sentence, deacc=True)` (fixes F3), optionally with `gensim.models.phrases.Phrases`
     (min_count 10, threshold ~10) for bigrams such as `prince_andrew` and `princess_mary`. Store an `accent_map` from each deaccented token to its most frequent accented form for display.
5. **Train.** `Word2Vec(vector_size=100, window=5, min_count=5, sg=1, negative=5, epochs=5, workers=1, seed=42)`.
   Also set `PYTHONHASHSEED=0`. gensim notes that full determinism needs a single worker **and** a fixed hash seed.
   Optional extras: epochs=10 (the lab); and seeds 1–5 to report a **neighbor-stability score** (the overlap of the top-10 across seeds), which supports the honest UI flags for F5.
6. **Export.** Use `model.wv.get_normed_vectors()` → `float32` `.bin` (little-endian) and int8 quantized; `index_to_key` + `get_vecattr(w,"count")` → `vocab.json`; top-20 neighbors; PCA; and `parity.json`.
7. **NER and characters** (for the enhancement, see `08`): spaCy `en_core_web_sm` (or `_trf` for accuracy) on the original text → PERSON spans →
   resolve them against a **hand-curated alias table** (`pipeline/aliases.yaml`, ~60 main characters). The model alone will merge
   "Prince Andrew" and "Prince Vasíli" incorrectly. Count co-occurrence per paragraph per Book.
8. **Passage index.** Word → sentence IDs (cap ~50 per word), split into one chunk per Book for lazy loading.
9. **Meta.** Write versions (`pip freeze` subset), the seed, corpus stats and the git SHA to `model-meta.json`.

## Where to run it
- **Recommended:** run it locally or in **GitHub Actions** (`.github/workflows/build-data.yml`, triggered when `pipeline/**` or `data/raw/**` changes), then commit the
  outputs to `public/data/`. The Netlify build then needs only Node, which keeps it fast and deterministic.
- Alternative: Netlify builds can run Python (the `PYTHON_VERSION` env var is supported in builds), but installing gensim and spaCy on every deploy is slow and
  fragile. Avoid it.

## Validation
- `pytest pipeline/tests`: the classroom model reproduces the notebook stats (50,797 lines, 553,334 tokens, vocab 6,581, war~peace ≈ 0.7959 ± 0.01,
  since minor version differences can shift scores slightly; log the exact gensim/numpy versions used).
- Run sanity checks on the cleaned model: no `gutenberg`/`license` in the vocab; `natasha` exists; character neighbors make sense (manual review list).
