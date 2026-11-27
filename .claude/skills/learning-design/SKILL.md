---
name: learning-design
description: "Pedagogy for teaching word embeddings: learning objectives, scaffolding, misconceptions, classroom and presenter use. Use when designing explainers, tutorials, onboarding or instructor features."
---

# Learning design

## Learning objectives (a student who uses the app can…)
1. Explain that Word2Vec learns from **context** ("You shall know a word by the company it keeps").
2. Read a cosine similarity score as "how alike the contexts are", not "same meaning".
3. Explain why a small corpus (about 0.55M tokens) gives unstable neighbors and failed analogies.
4. Relate PCA plots to the full 100-d space, and know what a 2-D projection loses.
5. Run a simple experiment (5 vs 10 epochs) and interpret the change.

## Known misconceptions to design against
- "war ≈ peace means they're synonyms" → show the shared-context passages.
- "higher similarity = better model" → the 10-epoch scores dropped (`docs/01` §3).
- "the PCA map is the model" → show the projection caveat.
- "analogies always work" → king − man + woman fails here; explain why.

## Scaffolding pattern
Predict → try → explain → reflect. Before showing a result, invite the student to guess it.

## Instructor features
Presenter mode (large type, high contrast), deep links to preset explorations, and a one-page "how to use this in class" guide.

## Rules
Explainers should be under 80 words each, use the notebook's "word address" metaphor, and link to the Methods page for depth.
