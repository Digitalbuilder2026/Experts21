---
name: roadmap-prioritization
description: "Score and sequence features by value \u00f7 effort (RICE), manage scope and releases for the Word Atlas. Use when choosing what to build next, cutting scope, or planning releases."
---

# Roadmap prioritization

## Current roadmap (owner-approved, `docs/08`)
- **v1.0:** notebook features (neighbors, compare, analogy, map + heatmap, word card, epoch lab) + "Why?" evidence passages.
- **v1.1 (the NLP deliverable):** character co-occurrence network by Book + emotion arc across the 365 chapters.
- **v1.2:** semantic passage search (MiniLM + Transformers.js).
- **Built (owner decision 2026-11-28):** "Explain this score" in the Compare view via `/api/explain` (Netlify Function). "Ask the book" (RAG chat) stays out of scope.

## RICE scoring
`score = Reach × Impact × Confidence ÷ Effort`
- Reach: share of ICP sessions that touch the feature (0–1).
- Impact: 0.25 / 0.5 / 1 / 2 / 3 (massive).
- Confidence: 0.5 / 0.8 / 1.
- Effort: agent-days.

Score against the **primary ICP (students)** first. Add a note when segment C (readers) changes the ranking.

## Scope rules
- The definition of done in `docs/00` is the release gate; don't add scope to a release in progress.
- Any new idea goes in a "Later" list with a RICE score, not into the current release.
- A change to an owner decision goes to `decision-and-risk-log` as a proposal.
