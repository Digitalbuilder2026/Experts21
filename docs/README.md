# Research Docs: War & Peace Word2Vec, from Notebook to Deployed NLP App

These docs are the shared context for the expert agent team that will build this project. Every agent should read
`00-project-brief.md` first, then the files for its role (see `10-agent-team.md`).

**Pipeline:** ICP → UI in Claude Design → code via Claude Code → push to GitHub → deploy on Netlify → add an NLP feature.

**Inputs:**
- `Build_Your_Own_Word2Vec_Final.ipynb`: a Gensim Word2Vec skip-gram model trained on *War and Peace*
  (Project Gutenberg eBook #2600, Maude translation).
- `pg2600.txt`: the raw Gutenberg text (3.2 MB, 66,041 lines, about 566K words, UTF-8, CRLF line endings).

Research date: 2026-11-27. Product facts (Claude Design, Netlify) change quickly, so check `12-sources.md` again before acting on them.

## Index

| # | File | What it covers | Main readers |
|---|------|----------------|--------------|
| 00 | [project-brief.md](00-project-brief.md) | Goal, scope, constraints, key decisions, definition of done | Everyone |
| 01 | [source-analysis.md](01-source-analysis.md) | What the notebook and text contain, its measured results, and the flaws to fix | Data/ML, NLP |
| 02 | [icp.md](02-icp.md) | Ideal Customer Profile: segments, the primary ICP, jobs-to-be-done, validation plan | Product, Design |
| 03 | [claude-design.md](03-claude-design.md) | How to use Claude Design in Nov 2026, prompt pack, handoff to Claude Code | Design, Frontend |
| 04 | [architecture.md](04-architecture.md) | Static-first architecture, data formats and sizes, the browser math | Frontend, Data/ML |
| 05 | [data-pipeline.md](05-data-pipeline.md) | Python export pipeline: cleaning, retraining, and exporting web assets | Data/ML |
| 06 | [github-workflow.md](06-github-workflow.md) | Repo layout, branching, commits, CI with Claude Code | Everyone |
| 07 | [netlify-deploy.md](07-netlify-deploy.md) | Netlify setup (Git, CLI, or MCP), `netlify.toml`, functions, environment variables | DevOps |
| 08 | [nlp-enhancements.md](08-nlp-enhancements.md) | NLP features ranked, with a recommended roadmap | NLP, Product |
| 09 | [claude-api-integration.md](09-claude-api-integration.md) | The "Explain this score" Claude feature behind a Netlify Function: **built** (owner decision 2026-11-28) | Backend, DevOps |
| 10 | [agent-team.md](10-agent-team.md) | Agent roster, ownership, handoffs, ready-to-use briefs | Orchestrator |
| 11 | [risks-and-open-questions.md](11-risks-and-open-questions.md) | Risks, **owner decisions (2026-11-27)**, what is still open | Everyone |
| 12 | [sources.md](12-sources.md) | Sources and their verification status | Everyone |
| ★ | [methods-draft.md](methods-draft.md) | Source text for the in-app Methods page: corpus, models, how similarity works, known limits, references | Frontend, Writer, NLP |
| ★ | [experiments/2026-11-28-word2vec-ablation.md](experiments/2026-11-28-word2vec-ablation.md) | Word2Vec ablation experiment write-up (in progress, nlp-scientist) | NLP, Writer |
| ★ | [how-to-talk-to-your-experts.md](how-to-talk-to-your-experts.md) | Example prompts: one expert, the whole team, multi-expert questions | Everyone |
| ★ | [agent-brains.md](agent-brains.md) | Each agent's model (opus / sonnet / haiku) and why, its persona, and its knowledge folder | Everyone |
| ★ | [expert-roster.md](expert-roster.md) | Full advisory + build expert roster (one-line jobs) and the shared skill matrix | Orchestrator, consultant |
