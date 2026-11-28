# Reference card: the Word2Vec paper (Mikolov et al., 2013)

Reference card for the original Word2Vec paper. **The PDF is not stored in this repo** because of its license (see below). Read it at arXiv.

## Citation
Mikolov, T., Chen, K., Corrado, G., & Dean, J. (2013). *Efficient Estimation of Word Representations in Vector Space.* arXiv:1301.3781 [cs.CL], v3, 7 Sep 2013. https://doi.org/10.48550/arXiv.1301.3781

## Links (pin v3 so page and table numbers match our notes)
- Abstract: https://arxiv.org/abs/1301.3781v3
- PDF: https://arxiv.org/pdf/1301.3781v3
- HTML: https://arxiv.org/html/1301.3781v3

## License note
arXiv distributes this paper under the **arXiv non-exclusive distribution license 1.0** (http://arxiv.org/licenses/nonexclusive-distrib/1.0/). The paper's abstract page links to that license, as checked on 2026-11-28. The license grants distribution rights to arXiv only, so we link to the paper instead of redistributing it. Review by ip-counsel (Victor), 2026-11-28; planning guidance, not legal advice.

## Key facts (our words; page and table numbers refer to v3)
- There are two architectures: **CBOW** predicts a word from its context, and **Skip-gram** predicts the context from a word (Fig. 1, pp. 4–5). Our models use Skip-gram (`sg=1`).
- The word-analogy test (e.g. king − man + woman ≈ queen, p. 2) counts only an exact-match answer as correct (§4.1, p. 6).
- Accuracy rises when data and vector size grow together. The training sets range from 24M to 783M words (Table 2) and, for the best results, reach 6B words (Table 6).
- On meaning-based (semantic) questions, Skip-gram scored 55%, against 24% for CBOW (Table 3, p. 7).

## Where our analysis lives
- Plain-language summary and citation: `docs/12-sources.md` §Research papers
- Our ablation on *War and Peace*: `docs/experiments/2026-11-28-word2vec-ablation.md`
- Methods page draft: `docs/methods-draft.md`
