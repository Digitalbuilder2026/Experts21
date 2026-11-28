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
- **One Claude feature, server-side only** (owner decision 2026-11-28, replacing the 2026-11-27 "no LLM" decision): "Explain this score" in the Compare view calls Claude from the Netlify Function `netlify/functions/explain.ts`. The key comes from the `ANTHROPIC_API_KEY` environment variable in Netlify and never reaches the browser (`09-claude-api-integration.md`).
- **Decisions are recorded** in `11-risks-and-open-questions.md`: primary ICP = students (A); React; Netlify team Digitalbuilder2026;
  ship both the Classroom and Cleaned models.
- **Reproducible.** Keep `seed=42` and `workers=1` (as in the notebook), and pin package versions.
- **Fix known data flaws** before shipping (`01-source-analysis.md` §4): Gutenberg boilerplate, one line counted as one
  sentence, and accented tokens.
- **Licensing.** The text is public domain in the US. Strip the Project Gutenberg header and footer, and any "Project
  Gutenberg" branding, from anything we redistribute, or keep the full license intact (`11-risks…` R5).

## Definition of done (status checked 2026-11-28, v1 build)
- [x] ICP doc approved by the owner. The owner chose segment A (students) as primary, with C through the character network, on 2026-11-27.
- [ ] Claude Design prototype approved, then handed off to Claude Code. **Not done.** The v1 UI was designed and built directly in Claude Code; the prompt pack in `03` is still available if the owner wants a Claude Design pass.
- [x] Repo on GitHub with app, pipeline, docs and CI (`.github/workflows/ci.yml`). Everything passes locally: 20 unit, 20 end-to-end (desktop and 360 px) and 8 pipeline tests. The first CI run on GitHub confirms "`main` is green".
- [ ] Netlify production URL live, with deploy previews on PRs. **Owner step:** follow the step-by-step guide in `README.md`, which covers importing the repo in team Digitalbuilder2026 and setting `ANTHROPIC_API_KEY`.
- [ ] NLP enhancement live. **v1.1 is built:** the character co-occurrence network (45 characters, spoiler-safe Book slider) and the emotion arc (365 chapters). **v1.2 (semantic passage search) is not built yet.**
- [x] Lighthouse mobile on the home page: Performance 91, Accessibility 100, Best Practices 100, SEO 100. Characters 95 and Emotion 96. Every view works at 360 px with no horizontal scroll. Note: views that need the 2.6 MB vector file before their first paint (Compare, Analogy, Map, Epoch lab) score about 73 on Lighthouse's simulated slow 4G; Accessibility is 100 on all of them.
- [x] The README explains the model, its limits, how to retrain, and how to deploy.
