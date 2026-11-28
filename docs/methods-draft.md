# Methods (draft source text for the in-app Methods page)

Status: draft, 2026-11-28. Owner: Owen (technical-writer). Facts come from `01-source-analysis.md`, `05-data-pipeline.md` and the Mikolov et al. paper (`12-sources.md`). When the app exists, this page must match `model-meta.json`. Pending review by nlp-scientist (facts), responsible-ai-advisor (limits wording) and learning-designer (pedagogy).

## Corpus
The text is *War and Peace* by Leo Tolstoy, in the Louise and Aylmer Maude translation (Project Gutenberg eBook #2600). The file has 66,041 lines and about 566K words. It is split into 15 Books and two Epilogues, with 365 chapters (`01` §1).

The Classroom model reads the file line by line. That gives 50,797 "sentences" and 553,334 tokens (`01` §3). A token is one lowercase word with punctuation removed.

This is a small corpus. Keep that in mind for everything below.

## Models
The app ships two models.

### Classroom (notebook-exact)
This model reproduces the course notebook exactly (`01` §2, §5).

| Setting | Value |
|---|---|
| Architecture | Skip-gram (`sg=1`) (Mikolov et al., 2013) |
| Vector size | 100 dimensions |
| Window | 5 |
| `min_count` | 5 |
| Negative samples | 5 |
| Epochs | 5 |
| Seed | 42 |
| Vocabulary | 6,581 words |

Library: gensim `Word2Vec`, trained with `workers=1` so the result is repeatable (`01` §2).

The Classroom model keeps the notebook's known flaws on purpose, so that students see the same numbers as in class. One example: the Project Gutenberg header and license text were part of the training data (`01` §4, F1).

### Cleaned (planned)
This model is not built yet. It will fix the flaws listed in `01` §4: strip the Gutenberg header and table of contents, split real sentences, and remove accents so "natasha" matches (F1–F3). The exact steps and parameters are in `05-data-pipeline.md`. This section will be filled in from `model-meta.json` once the pipeline runs.

## How similarity and analogies work
Wording follows the `science-communication` skill so it matches the rest of the app.

**Word2Vec.** The model reads the book and gives every word an *address*: a list of 100 numbers. Words that keep similar company get nearby addresses. The Skip-gram design learns each address by guessing the words that appear around a given word (Mikolov et al., 2013, Fig. 1).

**Cosine similarity.** This is how closely two addresses point in the same direction, from −1 (opposite) to 1 (same). In this book, scores above about 0.8 are close neighbors. For example, `war` and `peace` score 0.7959 in the Classroom model (`01` §3).

A high score means the two words appear in similar contexts. It does not mean they mean the same thing. `war` and `peace` are opposites, yet they share many contexts.

**Neighbors.** These are the words whose addresses are closest to the one you chose.

**Analogy (B − A + C).** Start at B, step away from A, step toward C, and see which word is closest to where you land. The paper tests this idea with questions such as *big* is to *bigger* as *small* is to *smaller*, and counts an answer as right only if the closest word is exactly the expected one (Mikolov et al., 2013, §4).

**PCA map.** This is a shadow of the 100-dimensional space flattened to 2-D. It is useful, but distances get distorted.

## Known limits
- **Small corpus.** Our text has about 0.55M tokens. The paper's experiments use 24M to 783M training words for its dimension-and-data comparison (Table 2), and a Google News corpus of about 6B words for its largest models (§4.2, Table 6). Our model has far less data than any of these.
- **Analogies fail here.** In the notebook, king − man + woman returned *debauchery, benefit, gracious…*, not *queen* (`01` §3). The paper's results come from much larger corpora, and it says that more data and higher dimensions both improve accuracy (§4.2). We expect, but have not proven, that corpus size is the main cause.
- **Unstable neighbors.** Training for 10 epochs instead of 5 lowered every tested pair similarity (for example, war/victory 0.88 to 0.66) and changed the neighbors of `war` (`01` §3). A higher score is not a better model.
- **Low-frequency words.** Every word seen five times gets a vector. If a word appears fewer than 20 times, its neighbors are shaky, and the app flags it (`01` §4, F7).
- **Translation.** The model learns from English text translated by the Maudes, not from Tolstoy's Russian.
- **Character names.** The Classroom model keeps stress accents (`natásha`), so typing "natasha" finds nothing there (`01` §4, F3). The Cleaned model is meant to fix this.

## Ongoing experiments
See [`experiments/2026-11-28-word2vec-ablation.md`](experiments/2026-11-28-word2vec-ablation.md) (in progress; written by the nlp-scientist).

## References
- Mikolov, T., Chen, K., Corrado, G., & Dean, J. (2013). *Efficient Estimation of Word Representations in Vector Space.* arXiv:1301.3781. https://arxiv.org/abs/1301.3781
- Text from Project Gutenberg eBook #2600, *War and Peace* (Maude translation). https://www.gutenberg.org/ebooks/2600 The shipped passages and data carry no Project Gutenberg branding or license text. This line is the attribution note, to be worded as the Project Gutenberg license allows (see the `copyright-and-license-review` skill; ip-counsel to confirm).
- gensim `Word2Vec`, used offline in the pipeline. https://radimrehurek.com/gensim/models/word2vec.html
