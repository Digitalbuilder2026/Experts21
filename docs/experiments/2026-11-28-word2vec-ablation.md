# Experiment: why do analogies fail on a small corpus? (Word2Vec ablation)

Date: 2026-11-28. Author: Amara (nlp-scientist). Status: complete. Grid is seed 42 only; section 9 adds seeds 1-5 for the two Classroom settings and corrects some single-seed statements.
Code: `pipeline/experiments/ablation.py`. Raw results: `pipeline/experiments/results/2026-11-28-ablation.csv` and `.json` (per-question answers, versions, params).

## 1. Question
Mikolov et al. (2013) show that vector arithmetic (king - man + woman = queen) works on models trained on hundreds of millions to billions of words. Our Classroom model sees 553,334 tokens. Does the notebook's analogy attempt fail because of the architecture, the vector size, the training length, or simply the corpus size? Does any setting in a small grid fix it?

## 2. Setup
- **Corpus:** `data/raw/pg2600.txt`, loaded exactly like the notebook's Classroom loader (`simple_preprocess(line)` per physical line, keep lines with more than one token, 2M-token cap; `docs/01-source-analysis.md` section 2). Result: 50,797 lines, 553,334 tokens, matching the notebook.
- **Grid (12 runs):** architecture (CBOW sg=0, Skip-gram sg=1) x vector_size (50, 100, 300) x epochs (5, 10). Fixed: window=5, min_count=5, negative=5, workers=1, seed=42. The full grid took 1 min 40 s on 4 cores, so it was not reduced.
- **Environment:** gensim 4.4.0, numpy 2.5.5, scipy 1.18.1, Python 3.13.18, `PYTHONHASHSEED=0`.
- **Analogy test set (hand-built for this novel):** 12 male/female pairs: prince/princess, count/countess, husband/wife, father/mother, son/daughter, brother/sister, he/she, his/her, man/woman, king/queen, uncle/aunt, boy/girl. Every ordered pair of pairs gives one question "a is to b as c is to ?" (12 x 11 = 132 questions), answered with gensim 3CosAdd `most_similar(positive=[b, c], negative=[a])`, scored as exact match (top-1) or answer within the top 5. The question words are excluded from the candidates (gensim's behavior). **No questions were skipped**: all 24 words are in the vocabulary. The full list of 132 questions with each run's top-5 answers is in the JSON (`runs[].analogy.questions`).
- **Two baselines I added** (a hit rate means little without them): (1) the nearest neighbor of c, with a and b excluded, so no arithmetic at all; (2) the nearest neighbor of b. A random guess among 6,581 words is about 0.015%.
- **A "lexical-only" subset (90 questions)** drops the he/she and his/her pairs, which are function words with huge counts (he 10,007; his 7,984) and are easy.
- **Stability:** for each architecture and size, the top-10 neighbors of 8 words at 5 epochs versus 10 epochs. Overlap = shared words out of 10. Seed is fixed, so this measures sensitivity to training length only, not seed variance.
- **Frequency of key words in the model:** prince 1,924, princess 916, count 726, countess 488, woman 193, king 58, uncle 110, aunt 47, **queen 9** (below the team's low-confidence threshold of 20).

## 3. Results

### 3.1 Parity check: PASS (exact)
The sg=1, 100d, 5-epoch run reproduces the notebook (`docs/01-source-analysis.md` section 3; `word2vec-training-and-evaluation` skill).

| Item | Notebook | This run | Delta |
|---|---|---|---|
| Lines / tokens | 50,797 / 553,334 | 50,797 / 553,334 | 0 |
| Vocabulary | 6,581 | 6,581 | 0 |
| war~peace | 0.7959 | 0.7959 | 0.0000 |
| war~victory | 0.8809 | 0.8809 | 0.0000 |
| war top neighbor | victory | victory (then progress .8496, beginning .8338, point .8337, minister .8288) | same order |

The 10-epoch run also matches the notebook's epoch experiment exactly: war~peace 0.6378 and war~victory 0.6567.

### 3.2 Pair similarities and training time
| Arch | Dim | Ep | Time (s) | war~peace | war~victory | love~friendship | prince~princess | battle~soldier | war top-1 |
|---|---|---|---|---|---|---|---|---|---|
| cbow | 50 | 5 | 2.6 | 0.8683 | 0.8593 | 0.7560 | 0.3487 | 0.4646 | world |
| cbow | 50 | 10 | 5.09 | 0.7350 | 0.8508 | 0.7484 | 0.2720 | 0.1795 | victory |
| cbow | 100 | 5 | 2.51 | 0.8742 | 0.8585 | 0.7453 | 0.3330 | 0.4861 | world |
| cbow | 100 | 10 | 4.84 | 0.7307 | 0.8577 | 0.7413 | 0.2485 | 0.1942 | victory |
| cbow | 300 | 5 | 3.46 | 0.8845 | 0.8585 | 0.7534 | 0.2978 | 0.5098 | world |
| cbow | 300 | 10 | 7.03 | 0.7401 | 0.8615 | 0.7529 | 0.2243 | 0.2004 | victory |
| skipgram | 50 | 5 | 7.1 | 0.8152 | 0.8828 | 0.8472 | 0.4570 | 0.3311 | victory |
| skipgram | 50 | 10 | 13.89 | 0.7255 | 0.7399 | 0.7605 | 0.5016 | 0.2133 | wars |
| **skipgram** | **100** | **5** | 7.14 | **0.7959** | **0.8809** | **0.8389** | **0.4672** | **0.3452** | **victory** |
| skipgram | 100 | 10 | 13.44 | 0.6378 | 0.6567 | 0.7080 | 0.3926 | 0.1969 | progress |
| skipgram | 300 | 5 | 9.49 | 0.8137 | 0.8887 | 0.8464 | 0.4427 | 0.3570 | victory |
| skipgram | 300 | 10 | 19.27 | 0.6286 | 0.6365 | 0.6968 | 0.3690 | 0.2000 | wars |

Bold row = the Classroom model. Times are wall-clock on a shared 4-core machine and vary by a few percent between runs; the similarity values were identical across two full runs (deterministic).

### 3.3 Analogy accuracy (132 questions, 3CosAdd, exact match)
| Arch | Dim | Ep | Top-1 (hits) | 95% CI (Wilson) | Top-5 | Lexical-only top-1 (n=90) | Baseline: neighbor of c, top-1 | Baseline: neighbor of c, top-5 | king - man + woman: rank of queen / top-1 answer |
|---|---|---|---|---|---|---|---|---|---|
| cbow | 50 | 5 | 27.3% (36) | 20-35% | 53.0% | 20.0% | 25.8% | 58.3% | 2124 / hunting |
| cbow | 50 | 10 | 22.0% (29) | 16-30% | 47.7% | 16.7% | 16.7% | 68.9% | 152 / ex |
| cbow | 100 | 5 | 25.0% (33) | 18-33% | 51.5% | 20.0% | 25.8% | 58.3% | 794 / quand |
| cbow | 100 | 10 | 21.2% (28) | 15-29% | 48.5% | 15.6% | 17.4% | 55.3% | 228 / ex |
| cbow | 300 | 5 | 25.0% (33) | 18-33% | 50.8% | 18.9% | 25.8% | 50.8% | 844 / hunting |
| cbow | 300 | 10 | 18.9% (25) | 13-26% | 46.2% | 14.4% | 16.7% | 62.9% | 168 / ex |
| skipgram | 50 | 5 | 25.8% (34) | 19-34% | 49.2% | 21.1% | 16.7% | 58.3% | 195 / ilariónovich |
| skipgram | 50 | 10 | 32.6% (43) | 25-41% | 55.3% | 24.4% | 17.4% | 59.9% | 55 / les |
| **skipgram** | **100** | **5** | 25.0% (33) | 18-33% | 47.0% | 21.1% | 25.8% | 58.3% | 203 / debauchery |
| skipgram | 100 | 10 | 26.5% (35) | 20-35% | 50.0% | 16.7% | 9.1% | 33.3% | 55 / rome |
| skipgram | 300 | 5 | 26.5% (35) | 20-35% | 47.7% | 22.2% | 25.0% | 58.3% | 208 / iván |
| skipgram | 300 | 10 | 26.5% (35) | 20-35% | 45.5% | 18.9% | 9.1% | 50.0% | 53 / rome |

**king - man + woman specifically (seed 42).** In all 12 seed-42 runs the answer is not "queen" (top-1 or top-5). **See section 9: other seeds sometimes put queen in the top 5, so this is a seed-42 result.** The top-5 for the Classroom model is debauchery, benefit, gracious, corrected, iván. Queen ranks 203rd of 6,581. Queen occurs only 9 times and king 58 times in the corpus, and neither is a theme of the book (this is a novel about counts, princes and an emperor). The best rank anywhere in the grid is 53rd (Skip-gram 300d, 10 epochs). The 10-epoch Skip-gram models put French function words (les, du, des, dieu) and "rome" on top, which comes from the French dialogue in the text.

**Which questions get answered.** For the Classroom model, 33 of 132 are top-1 hits, and 27 of those 33 have an answer of woman, her, she, mother or countess. These are high-frequency words that are close neighbors of the question's own c word. Per target word (11 questions each, Classroom model): woman 8/11, mother 6/11, her 5/11, she 4/11, countess 4/11, daughter 4/11, sister 1/11, girl 1/11, and **0/11 for wife, queen, aunt and princess**.

### 3.4 Neighbor stability, 5 vs 10 epochs (overlap of the top-10 neighbors, out of 10)
| Arch | Dim | Mean | war | peace | love | prince | emperor | soldier | moscow | napoleon |
|---|---|---|---|---|---|---|---|---|---|---|
| cbow | 50 | 4.38 | 5 | 2 | 6 | 4 | 4 | 5 | 5 | 4 |
| cbow | 100 | 3.62 | 4 | 1 | 4 | 4 | 5 | 3 | 4 | 4 |
| cbow | 300 | 3.38 | 4 | 1 | 3 | 3 | 4 | 4 | 4 | 4 |
| skipgram | 50 | 4.62 | 5 | 3 | 4 | 3 | 7 | 4 | 5 | 6 |
| **skipgram** | **100** | 4.12 | 4 | 2 | 3 | 6 | 4 | 4 | 4 | 6 |
| skipgram | 300 | 3.75 | 3 | 1 | 2 | 5 | 5 | 4 | 4 | 6 |

## 4. Findings in plain language
1. **The notebook is reproduced exactly** (vocab, war~peace, war~victory, and the 10-epoch values). The pipeline can treat sg=1, 100d, 5 epochs as the Classroom model.
2. **(Revised by section 9.) The analogy hit rate is about 25% in every setting, and the settings barely matter.** Across the grid, top-1 runs from 19% to 33%, but each estimate has a 95% interval of roughly +/-8 points, so almost every difference is within noise. The only run that looks clearly better is Skip-gram 50d 10 epochs (32.6%), and with 12 runs on one seed I would not trust it without replication.
3. **The 25% is mostly not analogy.** At 5 epochs, simply taking the nearest neighbor of the third word (no arithmetic) scores the same or better: 25.8% top-1 versus 25.0% for 3CosAdd on the Classroom model, and 58.3% versus 47.0% in the top 5. The arithmetic is not adding information at 5 epochs. At 10 epochs the neighbor baseline collapses (to 9.1% for Skip-gram 100d/300d) while 3CosAdd holds at 26.5%, so there the offset does contribute something, but the absolute hit rate is unchanged. I read this as "the hits are explained by neighborhoods of frequent words", not as evidence that the model encodes a gender direction.
4. **The question the owner would ask, king - man + woman, never returns queen as the top answer** (seed 42 grid and all seed-variation runs), for a plain reason: queen has 9 occurrences, too few to learn a vector that sits where the offset points. Failures on rare words follow directly from the data, not from a bug.
5. **Architecture and size trends from the paper do not show up cleanly.** CBOW is faster (about 2.5 to 3 times), and CBOW at 5 epochs is under-differentiated: war~peace 0.87-0.88 and its top neighbor of war is "world", where Skip-gram gives "victory". Bigger vectors did not help analogies: 300d is no better than 50d, and with 553K tokens more dimensions give less data per parameter.
6. **Neighbor lists are sensitive to training length.** Going from 5 to 10 epochs changes more than half of the top-10 neighbors (mean overlap 3.4 to 4.6 of 10). "peace" is the least stable word (1 to 3 of 10 shared). This is a fixed seed, so seed-to-seed variance (the team's Jaccard protocol, `word2vec-training-and-evaluation` skill) would likely be worse. Longer training also lowers war~peace from 0.80 to 0.64 in Skip-gram 100d, so absolute similarity values are not comparable across settings.

## 5. Comparison with Mikolov et al. (2013)
Citation: T. Mikolov, K. Chen, G. Corrado, J. Dean, *Efficient Estimation of Word Representations in Vector Space*, arXiv:1301.3781v3 (7 Sep 2013). PDF in `knowledge/nlp-scientist/`.
- **Scale (Table 2, p. 7; section 4.2, p. 6).** Their smallest training set is 24M words; at 24M, CBOW reaches 13.4% (50d), 19.4% (100d) and 23.2% (300d) on the semantic-syntactic test, and accuracy keeps rising with more data and more dimensions (up to 50.4% at 600d, 783M words). Our corpus is about 43 times smaller than their smallest cell (553K versus 24M). The paper says explicitly that dimension and data must grow together and that high dimensions on small data give diminishing returns (p. 6-7). Our flat 300d versus 50d result is consistent with this, though the test sets differ so the numbers are not comparable.
- **Architecture (Table 3, p. 7; Table 5, p. 8).** The paper finds Skip-gram much better on semantic questions (55% versus 24% at 640d, Table 3) and CBOW slightly better on syntactic ones. We see a weak, not significant Skip-gram edge at 10 epochs, and a clear Skip-gram advantage in neighbor quality at 5 epochs (war -> victory versus world). Our test is semantic only (gender pairs).
- **Training length (Table 5, p. 8; p. 7).** The paper reports that one epoch on twice the data is about as good as three epochs on the original data. We cannot test that, but more epochs on our fixed 553K tokens did not raise analogy accuracy (CBOW got slightly worse).
- **Exact-match metric (section 4.1, p. 6; section 5, p. 10).** The paper scores only exact matches, counts synonyms as errors, and notes that real quality is higher than the number (about 60% for the examples in Table 8). Our hit rates use the same strict rule, so the same caveat applies.
- **The king/queen example** appears in section 1.1 (p. 2). The paper's Table 8 (p. 10) examples all come from the best model (Skip-gram 300d, 783M words), roughly 1,400 times our data.
- **Test relation.** Our pairs are a small version of the paper's "Man-Woman" category (Table 1, p. 6, e.g. brother:sister :: grandson:granddaughter). The paper's own set has 8,869 semantic questions (p. 6); ours has 132 non-independent ones.

## 6. Limitations
- **One seed (42) in the 12-run grid.** Differences of a few points are not distinguishable from seed noise. Seed replicates exist only for two settings (section 9), and they show the seed-42 values are not typical for the queen rank and the neighbor baselines.
- **Small, hand-built test set.** 132 questions from 12 pairs; each pair appears 11 times as source and 11 times as target, so the questions are not independent and the Wilson intervals (which assume independence) are, if anything, too narrow. 'count' is ambiguous (title versus verb) and 'prince' is mostly a title before a name.
- **Gender-pair relation only.** No syntactic or geographic analogies, which the paper includes.
- **Classroom input only.** All 12 runs use the notebook's un-cleaned loader. I did not train the Cleaned corpus (deaccented, boilerplate removed), so I cannot say whether cleaning changes any of this.
- **Neighbor stability varies epochs, not seeds.** It is not the Jaccard seed-stability protocol.
- **Single-machine timing,** not a benchmark.
- **Interpretation of finding 3** (arithmetic adds something at 10 epochs) rests on one seed and aggregate counts, not a paired significance test.

## 7. Recommendations for the app
1. **Keep Classroom = sg=1, 100d, 5 epochs, unchanged.** It is parity-exact, and nothing in this grid beats it beyond noise. Do not retune hyperparameters to chase analogy scores.
2. **Cleaned model: keep the same hyperparameters** as Classroom and change only the input (deaccented, boilerplate removed). Nothing here justifies different settings. Because this ablation did not cover cleaned input, re-run `ablation.py` on the cleaned corpus once ml-pipeline-engineer produces it, before claiming anything about it.
3. **Keep the 10-epoch model as the "epoch lab"** (already planned in the skill). This ablation gives a concrete lesson: the same corpus gives war~peace 0.80 versus 0.64 and changes about half of the neighbors.
4. **Present analogies as a guided experiment, not a feature that works.** Suggested pattern: show the top-5 with the cosine scores, the **rank of the expected answer** (queen: 203 of 6,581), the occurrence count with a low-frequency flag (queen 9), and a "nearest neighbor of the third word" baseline line so students see that most "hits" come from neighborhoods. Pre-load king - man + woman as the failure case and prince - princess + count -> countess as a success, with the same caveats.
5. **Wording for the UI/Methods page (with responsible-ai-advisor):** "On a 553K-word novel, a hand-built set of 132 gender-pair questions got the exact answer about 1 time in 4, no better than looking up the nearest neighbor of one word. The original paper used models trained on hundreds of millions to billions of words." Do not call this "accuracy of the model". Frame the gender axis as what this 1869 novel in a 1920s translation associates, not facts about people.
6. **Quote ranges, not single values.** Done for the Classroom and 10-epoch settings (section 9). Do not show "queen rank 203" as a fixed fact; see 9.4.

## 8. Reproduce
From the repo root (needs gensim 4.4.0, numpy 2.5.5, scipy 1.18.1):
```bash
PYTHONHASHSEED=0 python pipeline/experiments/ablation.py
```
About 100 seconds. Writes `pipeline/experiments/results/2026-11-28-ablation.csv` and `.json`. For the parity run only: `PYTHONHASHSEED=0 python pipeline/experiments/ablation.py --only-parity`. No model files are saved.

## 9. Seed variation (added 2026-11-28)
Question: how much of what we saw is the seed? Method: the Classroom setting (sg=1, 100d, 5 epochs) and the 10-epoch setting (sg=1, 100d, 10 epochs) each retrained with seeds 1, 2, 3, 4, 5 plus the reference seed 42 (n = 6 per setting; all else identical, workers=1, PYTHONHASHSEED=0). SD is the sample SD (n-1). Neighbor stability is the top-10 Jaccard over all 15 pairs of the 6 seeds (overlap = shared words out of 10); the skill's flag applies: mean Jaccard below 0.5 means unstable. Data: `pipeline/experiments/results/2026-11-28-seeds.csv` and `.json` (every run, every neighbor list). Seed 42 reproduces the grid values exactly (war~peace 0.7959 and 0.6378). Run time about 2 minutes.

### 9.1 Pair similarities and analogy metrics across seeds (mean, SD, min to max)
| Metric | Classroom (5 ep) | 10 epochs |
|---|---|---|
| war~peace | 0.785, SD 0.022, 0.764 to 0.818 | 0.619, SD 0.020, 0.597 to 0.642 |
| war~victory | 0.857, SD 0.019, 0.828 to 0.881 | 0.643, SD 0.019, 0.619 to 0.665 |
| love~friendship | 0.825, SD 0.014, 0.805 to 0.839 | 0.687, SD 0.019, 0.654 to 0.708 |
| prince~princess | 0.435, SD 0.024, 0.405 to 0.467 | 0.366, SD 0.027, 0.316 to 0.393 |
| battle~soldier | 0.333, SD 0.039, 0.277 to 0.372 | 0.233, SD 0.047, 0.184 to 0.286 |
| Analogy top-1 (132 questions) | 23.1%, SD 2.1, 20.5 to 25.0 | 29.7%, SD 4.0, 25.0 to 34.8 |
| Analogy top-5 | 49.0%, SD 3.8, 42.4 to 53.0 | 49.9%, SD 4.0, 44.7 to 56.1 |
| Lexical-only top-1 (90 questions) | 15.9%, SD 3.3, 13.3 to 21.1 | 20.4%, SD 4.5, 15.6 to 25.6 |
| Baseline: neighbor of c, top-1 | 16.8%, SD 5.5, 8.3 to 25.8 | 10.5%, SD 6.5, 0.8 to 18.2 |
| Baseline: neighbor of c, top-5 | 52.8%, SD 6.8, 41.7 to 58.3 | 45.8%, SD 8.7, 33.3 to 58.3 |
| Queen rank in king - man + woman (of 6,581) | median 28.5 (values 203, 3, 50, 24, 47, 6); mean 55.5 | median 7.5 (values 55, 3, 14, 9, 5, 6); mean 15.3 |

The seed-42 notebook run is at or near the extreme of several ranges: its war~victory 0.8809 is the maximum, and its queen rank 203 is the worst of the six.

### 9.2 What the war neighbor and king - man + woman do by seed
- **war top neighbor:** Classroom: victory for seeds 42, 1 and 5, minister for seeds 2, 3 and 4 (the notebook's "victory" holds in 3 of 6 seeds). 10 epochs: progress (42), campaign (1), oldenburg (2, 3, 4, 5).
- **king - man + woman:** queen is never the top-1 in any of the 12 runs. It enters the top 5 in 1 of 6 Classroom seeds and 2 of 6 ten-epoch seeds. Top-1 answers are junk or French/Russian-name tokens (debauchery, jesus, misfortunes, au, rome, des).

### 9.3 Neighbor stability across seeds (mean top-10 Jaccard; unstable = below 0.5)
| Word | Classroom: Jaccard (min to max) | overlap /10 | 10 epochs: Jaccard (min to max) | overlap /10 |
|---|---|---|---|---|
| war | **0.32** (0.18 to 0.43) | 4.7 | **0.39** (0.25 to 0.54) | 5.5 |
| peace | **0.31** (0.11 to 0.54) | 4.5 | **0.32** (0.18 to 0.43) | 4.8 |
| love | 0.78 (0.67 to 1.00) | 8.7 | 0.55 (0.43 to 0.82) | 7.0 |
| prince | **0.45** (0.33 to 0.82) | 6.1 | 0.51 (0.33 to 0.82) | 6.7 |
| emperor | 0.68 (0.54 to 0.82) | 8.1 | 0.55 (0.43 to 0.82) | 7.0 |
| soldier | **0.44** (0.33 to 0.54) | 6.1 | **0.47** (0.33 to 0.67) | 6.3 |
| moscow | 0.55 (0.43 to 0.67) | 7.1 | 0.68 (0.54 to 0.82) | 8.1 |
| napoleon | 0.59 (0.43 to 0.82) | 7.4 | 0.53 (0.43 to 0.67) | 6.9 |

Bold = flagged unstable (mean Jaccard below 0.5): war, peace, prince and soldier in the Classroom model; war, peace and soldier at 10 epochs. Abstract words (war, peace) are the least stable; concrete names (moscow, napoleon, emperor) and love in the Classroom model are steadier.

### 9.4 Findings and corrections
1. **Seed noise is about as large as the effects in section 3.** Analogy top-1 varies by about 5 points (SD 2 to 4) between seeds for one setting. The seed-42 Classroom value (25.0%) is the maximum of its six seeds (mean 23.1%).
2. **The "no better than the neighbor baseline" finding (3) is weaker than stated.** Averaged over seeds, the Classroom model's 3CosAdd top-1 (23.1%) is above the neighbor-of-c baseline (16.8%), because seed 42 happens to have the strongest baseline (25.8%). In the top 5 the baseline is still at or above 3CosAdd (52.8% versus 49.0%). At 10 epochs 3CosAdd is clearly ahead on top-1 (29.7% versus 10.5%). A fair statement: the offset adds a few points of top-1 over a neighbor lookup, the absolute rate stays below about 35%, and most hits still come from frequent words. This section replaces my earlier, stronger wording.
3. **Queen rank is a distribution, not a number.** The notebook seed gives 203 of 6,581; other seeds give 3 to 50. Even so, queen was never the top-1 answer, and the unlucky-to-lucky spread is itself a teaching point. For the UI, quote "rank 3 to 203 depending on seed" rather than a single rank.
4. **The notebook's headline neighbors are seed-dependent.** The 0.7959 and "war -> victory" shown in the Classroom model are one draw. Two to four of war's top-10 neighbors typically change from seed to seed (Jaccard 0.32).
5. **The Classroom model is exact for seed 42 only.** That is the right design for notebook parity. The app should still show the stability flag for war, peace, prince and soldier.

### 9.5 Ranges the Methods page can quote
- "Across six random seeds, war~peace in the Classroom model ranged from 0.76 to 0.82 (notebook seed: 0.796) and the war-victory similarity from 0.83 to 0.88."
- "Hand-built gender analogies (132 questions) were answered exactly 20% to 25% of the time in the top-1 position across seeds (top-5: 42% to 53%)."
- "king - man + woman never returned queen as the first answer; queen ranked between 3rd and 203rd of 6,581 words depending on the seed."
- "On average, only about 3 to 6 of the top-10 neighbors of war, peace, prince and soldier were shared between two training seeds; words like these are flagged as unstable."

Limitations specific to this section: n = 6 seeds per setting, only two settings, the same hand-built questions, and ranges are observed minimum and maximum, not confidence intervals. Seeds change the initialization and sampling only; the corpus is fixed, so this understates variation from the data itself.

Reproduce: `PYTHONHASHSEED=0 python pipeline/experiments/ablation.py --seeds 1 2 3 4 5` (about 2 minutes; writes `2026-11-28-seeds.csv` and `.json`; does not touch the grid results).
