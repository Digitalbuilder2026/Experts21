# 11: Risks, Decisions and Open Questions

## Risks
| ID | Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|---|
| R1 | The standalone claude.ai/design closes on **2026-12-14** | Certain | Med | Work in Claude chat/Artifacts or Claude Code `/design`; move any existing standalone projects or design systems before then |
| R2 | Netlify MCP not authorized in the agent session (update 2026-11-27: the connector now appears in the session) | Low | Low | Owner connects it in the claude.ai connector settings, or use Git-based deploy (option A, `07`) |
| R3 | Numbers drift from the notebook (gensim/numpy versions, threads) | Med | Med | Pin versions, `workers=1`, `PYTHONHASHSEED=0`, parity tests with tolerance |
| R4 | Users over-trust similarity scores (e.g. war≈peace "means" similar) | High | Med | Explainer copy, Why? passages, low-confidence flags |
| R5 | Project Gutenberg license/trademark when redistributing the text | Med | Med | Strip all PG headers, footers and branding from redistributed text (the PG license permits this), or keep the full license. Credit the Maude translation |
| R6 | NER alias errors in the character network | High | Med | Curated alias table + manual review of the top 60 characters |
| R7 | Payload too heavy on school networks | Low | Med | int8 vectors, lazy tabs, Transformers.js only on demand |
| R8 | LLM cost or abuse of `/api/explain` (reopened 2026-11-28) | Med | Med | Inputs are validated, and the server recomputes the score and reads passages by id. 8 requests/min per IP (best-effort, per instance). Low effort and `max_tokens` 1500. The owner sets a monthly spend limit in the Anthropic Console. |
| R9 | Explanations time out (Netlify function time limit) | Low | Low | The SDK timeout is 25 s with no retry. If they time out, set `CLAUDE_MODEL=claude-haiku-5-5` in Netlify |
| R10 | The 2.6 MB float32 vectors slow the first paint of Compare, Analogy and Map on slow networks (Lighthouse about 73) | Med | Low | Home renders text first and loads the vectors after. Possible next steps: precomputed neighbor files, or a float16 or int8 first pass followed by exact float32 |

## Owner decisions (2026-11-27)
| # | Question | Decision |
|---|---|---|
| 1 | Primary ICP | **Segment A (intro-NLP students)** is primary; segment C (Tolstoy readers) is served through the character network |
| 2 | The NLP enhancement deliverable | **Character network + emotion arc** (v1.1), then **semantic passage search** (v1.2) |
| 3 | Ship an LLM feature? | ~~**No.**~~ **Changed 2026-11-28: yes, one feature.** "Explain this score" calls Claude from a Netlify Function, with the key in Netlify's `ANTHROPIC_API_KEY` environment variable and never in the browser (see `09`). Before the change: No Claude API feature, no API key, no Netlify Functions in scope. `09` is kept for reference only |
| 4 | Netlify team/account | **Digitalbuilder2026** (site name and custom domain still to be decided; default `*.netlify.app`) |
| 5 | Frontend framework | **React** (+ Vite + TypeScript) |
| 6 | Keep the "Classroom" model next to "Cleaned"? | **Yes**, both are shipped and clearly labelled |

## Still open
- Final product name (working name: "War & Peace Word Atlas") and Netlify site name / custom domain.
