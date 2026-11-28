---
name: code-review
description: "Review pull requests for correctness, data-contract compliance, security and simplicity before merge. Use when reviewing a PR or a diff in this repo."
---

# Code review

## Order of checks
1. **Correctness:** does it do what the PR says? Look for edge cases (word not in the vocab, empty set, accents, the Classroom vs Cleaned switch).
2. **Contracts:** data paths, schema and URL params match `data-contract-design` and `react-vite-typescript`.
3. **Owner decisions:** Claude calls only inside `netlify/` (never in `src/`); React; static-first (no runtime Python).
4. **Tests:** new logic has tests; parity tests are untouched or still pass.
5. **Security:** no secrets; no `dangerouslySetInnerHTML` with corpus text (escape it); dependencies are reasonable.
6. **Accessibility and performance:** obvious regressions.
7. **Simplicity:** dead code, duplication, needless abstraction.

## Output
Findings ranked most severe first: `file:line`, what is wrong, a concrete failure scenario, a suggested fix. Mark each as blocking or non-blocking.
Don't approve your own work. Reviews go to the PR author's role, and the human owner approves the merge.
