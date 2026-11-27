---
name: copyright-and-license-review
description: "Rights clearance: Project Gutenberg license and trademark, public-domain status, translation, open-source, model and lexicon licenses, LICENSE and NOTICE files. Use when redistributing text, data, models or dependencies. Flags issues for a qualified professional; not legal advice."
---

# Copyright and license review

> Guidance for planning only, **not legal advice**. Flag material questions for a qualified attorney.

## The text
- *War and Peace* (Maude translation, first published in 1922–23). Project Gutenberg lists it as public domain **in the US**. Status outside the US depends on local law (the translators died in 1938 and 1939, which matters for life+70 countries).
- The **Project Gutenberg License / trademark:** if we redistribute the text with PG branding, we must keep the full license. If we strip all references to Project Gutenberg (the header, footer and name), the remaining public-domain text can be shared freely. Recommendation: strip it from the shipped passages and data, and credit "Text from Project Gutenberg eBook #2600" only in an attribution note on the Methods page, worded as PG's license allows.
- The Classroom model is trained on the raw file, including the license text. That's fine for training, but don't display or redistribute the license text as passages.

## Software, models, data
| Item | License | Action |
|---|---|---|
| gensim | LGPL-2.1 | Used only offline in the pipeline; not distributed |
| spaCy + `en_core_web_sm` | MIT | NOTICE |
| all-MiniLM-L6-v2 | Apache-2.0 | NOTICE (v1.2) |
| Transformers.js | Apache-2.0 | NOTICE |
| D3 | ISC | NOTICE |
| NRC Emotion Lexicon | Its own terms (free for research/education) | **Verify before shipping**; record the terms |
| VADER | MIT | NOTICE |

## Repo
- Add `LICENSE` (recommend MIT for the code, owner to confirm) and `NOTICE` (third-party attributions).
- The derived data (vectors, network) is our own work from a public-domain text; release it under the same license as the code or CC-BY. That's the owner's decision.
