# Note (2026-11-28): Word2Vec ablation, analogy failure on a small corpus

Written by Amara (nlp-scientist). Full report: [`docs/experiments/2026-11-28-word2vec-ablation.md`](../../docs/experiments/2026-11-28-word2vec-ablation.md). Data: `pipeline/experiments/results/2026-11-28-ablation.{csv,json}`; code: `pipeline/experiments/ablation.py`.

Short version:
- Parity with the notebook is exact (vocab 6,581; war~peace 0.7959; war~victory 0.8809; 10-epoch 0.6378 / 0.6567).
- 12-run grid (CBOW/Skip-gram x 50/100/300d x 5/10 epochs), 132 hand-built gender-pair analogy questions: top-1 about 19-33% (CI about +/-8 points), about 25% for Classroom, no better than the nearest neighbor of the third word at 5 epochs.
- king - man + woman fails in all 12 runs (queen occurs 9 times; rank 203 of 6,581 in Classroom).
- 5 vs 10 epochs changes more than half of the top-10 neighbors (mean overlap 3.4-4.6 of 10).
- Caveats: grid is seed 42 only, Classroom input only, small non-independent test set.
- Seed variation (seeds 42 + 1-5, Classroom and 10-epoch settings; section 9 of the report; `pipeline/experiments/results/2026-11-28-seeds.{csv,json}`): war~peace 0.76-0.82 (Classroom) and 0.60-0.64 (10 ep); analogy top-1 20-25% (Classroom) and 25-35% (10 ep); queen rank 3-203 (Classroom, notebook seed is the worst, 203) and 3-55 (10 ep); queen never top-1. Mean top-10 Jaccard across seeds below 0.5 (unstable) for war, peace, prince, soldier (Classroom) and war, peace, soldier (10 ep). The notebook seed is at the favorable edge for war~victory (0.8809 is the max), so section 3 'no better than neighbor baseline' is weaker than first stated (section 9.4).
- Next: re-run on the Cleaned corpus when it exists.
