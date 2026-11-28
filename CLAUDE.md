# CLAUDE.md: War & Peace Word Atlas + Expert Agent Team

## What this repo is
A project to turn a Word2Vec notebook trained on Tolstoy's *War and Peace* (Project Gutenberg #2600) into a deployed, interactive web app:
**ICP → Claude Design UI → Claude Code → GitHub (`main`) → Netlify (team Digitalbuilder2026) → NLP enhancement.**
Research and decisions live in `docs/` (start at `docs/README.md` and `docs/00-project-brief.md`).

## Owner decisions (2026-11-27 and 2026-11-28; see `docs/11`)
- Primary ICP: intro-NLP students. Tolstoy readers are served through the character network.
- NLP deliverable: character network + emotion arc (v1.1), then semantic passage search (v1.2).
- **One Claude feature** (decided 2026-11-28): "Explain this score" calls Claude from the Netlify Function `netlify/functions/explain.ts`; `ANTHROPIC_API_KEY` lives only in Netlify's environment, never in the browser or the repo.
- React + Vite + TypeScript; static-first (Python runs only offline, in `pipeline/`).
- Ship both the **Classroom** (notebook-exact) and the **Cleaned** Word2Vec models.

## The expert team
28 project subagents in `.claude/agents/`, sharing 37 project skills in `.claude/skills/`. Each agent preloads the skills it uses (`skills:` in its frontmatter).
The full roster, skills per agent and skill matrix are in `docs/expert-roster.md`.

**Leadership**
- `engagement-lead`, **Maya** (Core, opus): Runs the engagement for the consultant: sequences the work, assigns tasks to agents, enforces the definition of done and owner decisions.

**Business**
- `product-strategist`, **Theo** (Core, opus): Owns the product vision, the v1.0 → v1.2 roadmap and scope trade-offs for the War & Peace Word Atlas.
- `icp-researcher`, **Priya** (Core, sonnet): Validates the primary ICP (intro-NLP students) and secondary segments through interviews and prototype tests, then turns them into personas and jobs-to-be-done.
- `learning-designer`, **Grace** (Advisory, sonnet): Makes sure the app teaches embeddings well: learning goals, explainer sequence, classroom and presenter use for instructors.

**Domain**
- `tolstoy-expert`, **Sasha** (Advisory, sonnet): Checks literary accuracy: characters and aliases, the Maude translation, Book and Epilogue structure, spoiler boundaries, and how the emotion arc is read.
- `dh-methodologist`, **Elias** (Advisory, sonnet): Keeps the 'distant reading' methods sound and reproducible, and writes the methods rationale for the Methods page.

**Technical**
- `software-architect`, **Kenji** (Core, opus): Owns the static-first architecture, the data contract and the cross-agent technical decisions (React + Vite + TS, no runtime Python, Claude only server-side).
- `nlp-scientist`, **Amara** (Core, sonnet): Designs and evaluates the NLP: Word2Vec Classroom vs Cleaned models, the character network (NER), the emotion arc and semantic search.
- `ml-pipeline-engineer`, **Diego** (Core, sonnet): Builds the deterministic Python pipeline `pipeline/build_assets.py` that turns pg2600.txt into versioned web artifacts and parity fixtures.
- `search-engineer`, **Lena** (Core, sonnet): Builds the 'Why?' passage index and v1.2 semantic passage search (sentence embeddings + Transformers.js).
- `dataviz-specialist`, **Rosa** (Core, sonnet): Designs and builds the PCA map, heatmap, character network and emotion-arc charts with D3, accessibly and in both themes.

**Design**
- `ux-designer`, **Jun** (Core, sonnet): Designs the prototype and design tokens in Claude Design for the ICP, then hands it off to Claude Code.

**Technical**
- `frontend-engineer`, **Sam** (Core, sonnet): Implements the React app from the design handoff: vector worker, URL state, all views and tabs.
- `accessibility-specialist`, **Noor** (Core, sonnet): Audits and fixes the app against WCAG 2.2 AA, including keyboard search, screen-reader chart fallbacks and contrast.
- `performance-engineer`, **Felix** (Advisory, haiku): Keeps the app fast on school Chromebooks and Wi-Fi: payload budget, int8 vectors, lazy loading and Lighthouse targets.
- `qa-engineer`, **Ingrid** (Core, sonnet): Owns the test strategy and gates: notebook parity, pipeline sanity checks, Playwright smoke tests and axe accessibility tests.

**Operations**
- `devops-engineer`, **Marcus** (Core, sonnet): Runs GitHub (branches, protection, CI) and Netlify (team Digitalbuilder2026, netlify.toml, previews, production) end to end.
- `security-engineer`, **Ravi** (Advisory, sonnet): Hardens the static site and the supply chain: headers, dependency and secret scanning, safe CI.
- `analytics-analyst`, **Chloe** (Advisory, haiku): Defines KPIs and privacy-friendly measurement (queries per session, share-link opens) and reports on the ICP's validation signals.
- `technical-writer`, **Owen** (Core, sonnet): Writes the README, Methods page, CLAUDE.md and in-app explainer copy, and keeps the docs/ folder current.

**Finance**
- `finance-analyst`, **Helen** (Advisory, opus): Models costs (Netlify plan, bandwidth, build minutes, Claude usage), the consultant's budget and fees, and the ROI of each roadmap item.

**Legal**
- `ip-counsel`, **Victor** (Advisory, opus): Clears the rights: Project Gutenberg license and trademark, the Maude translation's status, open-source and dataset licenses, and the repo LICENSE.
- `privacy-counsel`, **Simone** (Advisory, opus): Keeps student-facing use compliant (FERPA, COPPA, GDPR/CCPA), with cookieless analytics and a privacy notice.

**Ethics**
- `responsible-ai-advisor`, **Kofi** (Advisory, opus): Prevents overclaiming and harm: honest uncertainty copy, bias-probe framing and the limits of a small-corpus model.

**Marketing**
- `product-marketer`, **Isla** (Advisory, sonnet): Owns positioning, messaging and launch for students, instructors and Tolstoy readers.
- `community-marketer`, **Leo** (Advisory, sonnet): Runs launch content, educator and community outreach (course communities, Reddit, Goodreads), and SEO or social previews.

**Leadership**
- `orchestrator`, **Ada** (Core, opus): Takes any question, decides which experts to bring in, has them work together (in parallel, with a reconciliation round), and returns one combined answer.
- `team-builder`, **Quinn** (Core, opus): Creates new expert agents and skills and improves existing ones, keeping the roster, CLAUDE.md and the validator in sync.

## Brains, personas and knowledge
- Each agent has a model (`opus`, `sonnet` or `haiku`), a first name, a voice and a working style. The table and the reasoning are in `docs/agent-brains.md`.
- Each agent reads its own `knowledge/<agent>/` folder before every answer. Drop reference documents there; each folder's README says what belongs.

## How to use the team
Example prompts are in `docs/how-to-talk-to-your-experts.md`.
- **Ask the whole team anything (recommended):** run the session as the orchestrator, so it can spawn experts directly:
  ```bash
  claude --agent orchestrator
  ```
  Or, for a single question: `claude -p --agent orchestrator "Should we launch before v1.1?"`. It frames the question, picks 2–6 experts, runs them in parallel, reconciles disagreements and returns one attributed answer. (Tested 2026-11-27: it consulted ip-counsel, tolstoy-expert and technical-writer on a licensing question.)
- **From a normal session:** `/expert-routing <question>` lets the main conversation route and run the experts itself. "Use the orchestrator agent to answer …" or `@agent-orchestrator` also works where nested subagents are allowed. Where they aren't, the orchestrator returns a routing plan with briefs instead, and the main session runs those experts.
- **Ask one expert:** name it ("Have the ip-counsel agent review the Gutenberg license plan") or @-mention it (`@agent-nlp-scientist`).
- **Run delivery:** "Use the engagement-lead agent to plan the next phase."
- **Change the team:** "Use the team-builder agent to add a <role> expert" or "…improve the routing for licensing questions". Then check the result with `python3 scripts/validate_team.py`.
- **Use a skill directly:** each skill is also a slash command, e.g. `/netlify-deployment`, `/corpus-processing`.

## Rules for every agent and session
- Read `docs/00` and `docs/11` before acting; never override an owner decision silently. Propose changes in `docs/11`.
- Advisory agents are read-only. Core agents edit on feature branches, run the tests, and report failures honestly.
- Don't push to `main` or change production (Netlify) settings without the owner's explicit permission.
- No secrets in the repo. Legal and finance agents give planning guidance, not professional advice.
- Keep `docs/expert-roster.md`, `docs/agent-brains.md`, `CLAUDE.md`, `knowledge/` and `.claude/` in sync; `scripts/validate_team.py` must pass.

## The app (v1, built 2026-11-28)
- `src/`: React + Vite + TypeScript app (views in `src/views/`, vector math in `src/lib/vectors.ts`, tested for parity with gensim).
- `netlify/functions/explain.ts` + `netlify/lib/explain-core.ts`: the only server code; calls Claude with `ANTHROPIC_API_KEY`.
- `public/data/v1/`: generated data (contract in `public/data/v1/schema.md`); `pipeline/build_assets.py` builds it.
- Deploy steps: `README.md`. Netlify reads `netlify.toml`; the only setting to add in Netlify is `ANTHROPIC_API_KEY`.

## Commands
- App: `npm run dev`, `npm run build`, `npm run test`, `npm run e2e` (after a build)
- Data: `PYTHONHASHSEED=0 python pipeline/build_assets.py`, then `pytest pipeline/tests`
- Team check: `python3 scripts/validate_team.py`
