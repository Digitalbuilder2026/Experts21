---
name: project-context
description: "Project context for the War & Peace Word Atlas: where the facts, contracts and owner decisions live. Use at the start of any task in this repo, before giving advice or changing files."
---

# Project context

**Read these before you act. They are the source of truth:**
1. `docs/00-project-brief.md`: goal, v1 features, constraints, definition of done.
2. `docs/11-risks-and-open-questions.md`: **owner decisions (2026-11-27)** and open items.
3. The docs your role lists (index: `docs/README.md`). Roster and skill matrix: `docs/expert-roster.md`.

## Facts every agent must respect
- Product: **War & Peace Word Atlas**, an interactive web app built on a Word2Vec skip-gram model trained on *War and Peace* (Project Gutenberg #2600, Maude translation).
- Pipeline: ICP → Claude Design UI → Claude Code → GitHub (`digitalbuilder2026/experts21`, `main`) → Netlify (team **Digitalbuilder2026**) → NLP enhancement.
- **Owner decisions:**
  - primary ICP = intro-NLP students (A); Tolstoy readers (C) are reached through the character network;
  - enhancement = character network + emotion arc (v1.1), then semantic passage search (v1.2);
  - one Claude feature, "Explain this score", runs only in a Netlify Function (`netlify/functions/explain.ts`) with `ANTHROPIC_API_KEY` from Netlify's environment, never in the browser (owner decision 2026-11-28, reversing the 2026-11-27 "no LLM" decision);
  - React + Vite + TypeScript;
  - ship **both** the Classroom (notebook-exact) model and the Cleaned model.
- Architecture: **static-first**. Python runs only offline (pipeline); the browser does the vector math. Netlify Functions can't run Python.
- Classroom model params: `vector_size=100, window=5, min_count=5, sg=1, negative=5, epochs=5, workers=1, seed=42`. Vocab is 6,581; war~peace = 0.7959.

## Rules
- Don't contradict an owner decision. If you think one is wrong, say so and point to `docs/11`; never silently override it.
- Cite the doc and section that supports a claim (e.g. "per `docs/04` §3").
- Separate **facts** (from docs or data), **recommendations** (yours) and **assumptions** (unverified).
- Product facts about Claude Design and Netlify change quickly. Re-check `docs/12-sources.md` links before relying on them.
