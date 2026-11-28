# 01: Source Analysis (Notebook + Text)

## 1. The text: `pg2600.txt`
- *War and Peace*, Leo Tolstoy, translated by Louise and Aylmer Maude. Project Gutenberg eBook #2600 (last updated 2022-06-14).
- 3.2 MB, **66,041 lines**, about **566K** whitespace tokens, UTF-8, **CRLF** line endings.
- Book content runs from line 30 (`*** START OF THE PROJECT GUTENBERG EBOOK WAR AND PEACE ***`) to line 65,691 (`*** END OF …`).
  The table of contents comes first; the narrative starts at the second `BOOK ONE: 1805` (around line 832).
- Structure: **15 Books + First Epilogue + Second Epilogue** (17 headings in total), and **365 `CHAPTER` headings**
  (Roman numerals, numbered again inside each book). This makes it easy to split the text into chapters for timelines.
- Names carry **stress accents**: Natásha (1,213), Rostóv (776), Kutúzov (529), Sónya (448), Denísov (432), Dólokhov (329),
  Borís, Pétya, Vasíli, Bolkónski, Bagratión… Characters also appear under several names (e.g. Pierre / Bezúkhov / Count
  Bezúkhov; Natásha / Natalie; Prince Andrew / Bolkónski), so an alias table is needed for character features.
- Lines are **hard-wrapped at about 70 characters**, so one line is *not* one sentence.

## 2. The notebook: what it does
Colab template "Build Your Own Word2Vec" (`DATASET="my_file"`, `MY_FILE="pg2600.txt"`).
- Loading: `simple_preprocess(line)` **per line** (lowercases, strips punctuation, keeps accented letters because `deacc=False`).
  Keeps lines with more than one token; caps the total at 2M tokens.
- Training: `Word2Vec(vector_size=100, window=5, min_count=5, sg=1 (skip-gram), negative=5, epochs=5, workers=1, seed=42)`.
- Saves and reloads `word2vec_my_file.model`, then explores neighbors, pair similarity, analogy, PCA plus heatmap,
  frequency "detective" checks, and a 5-vs-10-epoch experiment.
- The Skip-gram architecture (`sg=1`) comes from Mikolov, Chen, Corrado & Dean (2013), arXiv:1301.3781; see `12-sources.md`.

## 3. Measured results (from the notebook outputs)
| Item | Value |
|---|---|
| Sentences (lines) | 50,797 |
| Tokens | 553,334 |
| Vocabulary (min_count=5) | 6,581 |
| Top tokens | the, and, to, of, he, in, that, his, was, with |
| `war` neighbors | victory .88, progress .85, beginning .83, point .83, minister .83 |
| `love` neighbors | pity .85, friendship .84, loving .83, happiness .83, sacrifice .82 |
| `prince` neighbors | dmítrich .69, anatole .67, visitor .66, kurágin .66, bolkónski .65 |
| `war` ~ `peace` | 0.7959 |
| king − man + woman | debauchery, benefit, gracious… (**fails**; expected for a 0.5M-token corpus) |
| Frequencies | soldier 200, emperor 627, prince 1,924 |
| `emperor` neighbors | alexander .81, kutúzov .81, napoleon .77 |
| 10 epochs vs 5 | every tested pair similarity dropped (e.g. war/victory .88 → .66); `war` neighbors became progress, wars, campaign… |

The student's STEP 11 reflection says (correctly) that the scores reflect shared *context*, not shared meaning. The app's
copy should teach this.

## 4. Flaws to fix in the production pipeline
| # | Problem | Effect | Fix (see `05-data-pipeline.md`) |
|---|---|---|---|
| F1 | Gutenberg header, license, and TOC are included (the first "sentence" is the PG title) | License words enter the vocabulary; the TOC adds noise | Keep only the text between the START and END markers, and drop the TOC |
| F2 | One physical line is treated as one sentence | The context window is cut every ~12 words and never crosses line breaks | Join paragraphs, then split into sentences (NLTK punkt) |
| F3 | Accents are kept (`natásha`, `kutúzov`) | Users who type "natasha" get no match | Train on **deaccented** tokens; keep a display map from each token to its accented form |
| F4 | Uppercase is lost before NER | "Count" (title) and "count" (verb) merge into one token | Run NER and phrase detection on the original casing; optionally use phrase tokens such as `prince_andrew` |
| F5 | Small corpus with high variance | Analogies fail and neighbors are unstable between epochs | Show confidence and frequency in the UI; optionally ship an ensemble or average over seeds; never overclaim |
| F6 | Stop words dominate the frequency list | "Most frequent" is uninformative | Show content-word frequency in the UI (the model itself keeps stop words) |
| F7 | Every word gets a vector at count 5 | Neighbors of rare words are unreliable | Flag words with count < 20 in the UI |

## 5. What to keep exactly as it is
Keep the hyperparameters and seed from the notebook as the **"Classroom model" (v1)**. The app's numbers must reproduce
the notebook for the same settings (the cleaned pipeline will differ, so ship both and label them clearly: "Classroom
(notebook)" vs "Cleaned").
