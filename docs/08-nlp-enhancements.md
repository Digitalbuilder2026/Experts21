# 08: NLP Enhancement Options

The brief asks us to "enhance the application with an NLP application". Below are options ranked by **value to the ICP ÷ effort**, all
compatible with the static-first architecture.

| Rank | Feature | NLP technique | ICP value | Effort | Runs where |
|---|---|---|---|---|---|
| **1** | **"Why?" evidence passages**: show the sentences where the two words share context | Inverted index, KWIC concordance | Very high (explains the scores, the core teaching job) | Low | Precomputed + browser |
| **2** | **Character co-occurrence network by Book** | NER (spaCy) + alias resolution + co-occurrence graph | High for segments A and C | Medium | Precomputed + D3 |
| **3** | **Semantic passage search** ("find passages about honor and death") | Sentence embeddings (all-MiniLM-L6-v2, 384-d) | High, and contrasts static vs contextual embeddings | Medium | Precompute passage embeddings in Python; embed the query in the browser with **Transformers.js** (quantized model ~23 MB, ~50–200 ms per query), or precompute only |
| 4 | **Sentiment / emotion arc across the 365 chapters** | Lexicon (VADER/NRC) or a transformer classifier | Medium; nice chart | Low–Med | Precomputed |
| 5 | **Semantic drift by Book**: train per-Book or war-vs-peace-chapter models, align with orthogonal Procrustes, and show how `love` or `war` moves | Diachronic embeddings | High "wow"; advanced teaching | Med–High | Precomputed |
| 6 | **Topic model of chapters** (LDA / BERTopic) | Topic modeling | Medium | Medium | Precomputed |
| 7 | **"Ask the book"**: RAG Q&A with citations | Retrieval (from #3) + Claude via a Netlify Function | High engagement; costs money and needs guardrails | Medium | Function, see `09` |
| 8 | **Bias / gender-direction probe** (he–she axis) | Embedding geometry | Medium for teaching ethics | Low | Browser |
| 9 | **Compare with a large pretrained model** (GloVe/word2vec-google-news neighbors for the same word) | Transfer comparison | High for teaching; large files | Medium | Precompute neighbors only for our vocab |

## Recommended roadmap
- **v1.0 (launch):** the core notebook features + **#1 Why? passages** (low cost and the biggest boost to understanding).
- **v1.1 (the "NLP application" deliverable):** **#2 Character network** with a Book slider and spoiler-safe mode, plus **#4 emotion arc** on the same timeline.
- **v1.2:** **#3 Semantic passage search** (static vs contextual embeddings side by side, a strong teaching moment).
- **v1.3 (optional, paid):** **#7 Ask the book** using retrieval from #3 and Claude with citations, behind rate limits.

## Notes and pitfalls
- NER on the Maude translation: titles (Prince, Count, Princess) and patronymics produce noisy spans. The curated alias table is what makes it work; budget time for it.
- Transformers.js: load it lazily, only on the search tab; cache the model in the browser; show download progress (the ICP uses school Wi-Fi).
- Keep every derived number reproducible from `pipeline/` and documented on a Methods page.
