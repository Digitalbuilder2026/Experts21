# 00: Project Brief

## Goal
Turn a classroom Word2Vec notebook trained on *War and Peace* into a **public, interactive web app**. Then extend it with
at least one further **NLP application**. The work follows this sequence:

1. **ICP**: define who the app is for (`02-icp.md`).
2. **Claude Design**: design the UI for that ICP (`03-claude-design.md`).
3. **Claude Code**: build the app and push it to GitHub (`06-github-workflow.md`).
4. **Netlify**: deploy with continuous deployment from `main` (`07-netlify-deploy.md`).
5. **NLP enhancement**: add a feature beyond word similarity (`08-nlp-enhancements.md`).

## Working product name
"**War & Peace Word Atlas**" (a placeholder; the Product agent finalizes it).

## Core features for v1 (from the notebook)
These features map one-to-one onto notebook STEPs 6 to 10, so the app matches what the notebook shows.

| Notebook step | App feature |
|---|---|
| STEP 6: nearest neighbors | Search a word and see its top-k neighbors with cosine scores |
| STEP 7: pair similarity | Compare two words with a similarity gauge |
| STEP 8: analogy B − A + C | Analogy builder, with an honest caveat when results are noise |
| STEP 9: PCA scatter and heatmap | Interactive 2-D map plus a heatmap for a chosen word set |
| STEP 10: detective (frequency) | Word card showing frequency, neighbors, and example passages |
| STEP 11 Q4: 5 vs 10 epochs | "Model lab" toggle that compares the two models |

## Hard constraints and key decisions
- **Static-first.** Netlify Functions run **TypeScript, JavaScript, or Go only, not Python**. Gensim therefore cannot run at
  request time. All Word2Vec work is **precomputed in Python** and shipped as static JSON/binary files; the browser does
  the cosine math (`04-architecture.md`).
- **Small payload.** There are about 6.6K vocabulary words × 100 dimensions. That is about 2.6 MB as float32, or about
  0.66 MB as int8. Easy to serve.
- **No LLM feature** (owner decision, 2026-11-27). No Claude API calls, no API keys, and no Netlify Functions in scope.
- **Decisions are recorded** in `11-risks-and-open-questions.md`: primary ICP = students (A); React; Netlify team Digitalbuilder2026;
  ship both the Classroom and Cleaned models.
- **Reproducible.** Keep `seed=42` and `workers=1` (as in the notebook), and pin package versions.
- **Fix known data flaws** before shipping (`01-source-analysis.md` §4): Gutenberg boilerplate, one line counted as one
  sentence, and accented tokens.
- **Licensing.** The text is public domain in the US. Strip the Project Gutenberg header and footer, and any "Project
  Gutenberg" branding, from anything we redistribute, or keep the full license intact (`11-risks…` R5).

## Definition of done
- [ ] ICP doc approved by the owner
- [ ] Claude Design prototype approved, then handed off to Claude Code
- [ ] Repo on GitHub with app, pipeline, docs, and CI; `main` is green
- [ ] Netlify production URL live, with deploy previews on PRs
- [ ] NLP enhancement live: character co-occurrence network + emotion arc (v1.1), then semantic passage search (v1.2), see `08`
- [ ] Lighthouse: Performance ≥ 90 and Accessibility ≥ 95 on mobile; works at 360 px width
- [ ] README explains the model, its limits, and how to retrain
