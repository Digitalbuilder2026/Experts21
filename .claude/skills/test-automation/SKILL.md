---
name: test-automation
description: "Automated tests for the Word Atlas: pytest for the pipeline, Vitest parity and unit tests, Playwright smoke and axe tests in CI. Use when writing tests, fixing failures or defining quality gates."
---

# Test automation

| Layer | Tool | What |
|---|---|---|
| Pipeline | `pytest pipeline/tests` | Classroom parity with the notebook (`word2vec-training-and-evaluation`), cleaned-corpus sanity, schema validity, determinism (two runs give identical hashes) |
| Math | Vitest | `topK`, analogy, PCA, int8 against `parity.json` (±1e-4, same top-5 order) |
| Contract | Vitest | Load the real `public/data/v{N}` files and validate them against `lib/contract.ts` |
| Components | Vitest + Testing Library | URL state round-trip, accent-insensitive search, empty and error states |
| E2E | Playwright (`--trace off` by default) | Smoke: search "love" → pity in the top 5; compare war/peace = 0.80; analogy runs; map renders; deep link restores state |
| A11y | `@axe-core/playwright` | Zero serious or critical violations per view |

## Rules
- Never skip, disable or loosen a test to get green. Fix the cause, or report it.
- Tests run in CI on every PR (`.github/workflows/ci.yml`). Pipeline tests run in `build-data.yml`.
- A failing test report includes the command, the output excerpt, the suspected cause and the owner role.
