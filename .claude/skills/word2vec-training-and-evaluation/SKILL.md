---
name: word2vec-training-and-evaluation
description: "Train, reproduce and evaluate gensim Word2Vec models (Classroom and Cleaned): determinism, parity with the notebook, neighbor stability, analogies. Use when training, comparing or validating embeddings."
---

# Word2Vec training and evaluation

## Training (gensim ≥ 4.3)
```python
Word2Vec(sentences, vector_size=100, window=5, min_count=5, sg=1, negative=5,
         epochs=5, workers=1, seed=42)
```
- Determinism requires `workers=1` **and** `PYTHONHASHSEED=0` in the environment. Pin gensim, numpy and scipy versions and log them in `model-meta.json`.
- Models: `classroom` (notebook-exact input), `cleaned` (deaccented sentences, see `corpus-processing`), `classroom-10ep` (epoch lab).

## Parity targets (Classroom, from the notebook)
- Vocab 6,581. war~peace 0.7959. war→victory .8809, progress .8496.
- love→pity .8499, friendship .8389. prince→dmítrich .6948.
- Counts: soldier 200, emperor 627, prince 1,924.
- 10 epochs: war/victory .6567, war/peace .6378.

Tolerance: ±0.01 across machines (BLAS differences), and the same top-5 order. Report exact deltas.

## Evaluation
- **Stability:** train seeds 1–5; for each word, the Jaccard overlap of the top-10 neighbors. Flag words < 0.5 as unstable.
- **Frequency flag:** count < 20 means low confidence.
- **Analogy:** gensim 3COSADD (`most_similar(positive=[B,C], negative=[A])`). Expect failures on this corpus and report them honestly.
- **Sanity:** cleaned vocab has no `gutenberg`/`license`; `natasha` is present; character neighbors are plausible (reviewed by `literary-text-expertise`).

## Exports
Use `get_normed_vectors()` → float32 little-endian, then int8 with a per-matrix scale. Write the vocab with counts, top-20 neighbors, and `parity.json`.
