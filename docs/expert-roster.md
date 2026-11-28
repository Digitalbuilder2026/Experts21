# Expert Roster and Skill Matrix

This is the full set of experts a consultant needs to advise on, and build, the **War & Peace Word Atlas** (see `docs/00-project-brief.md`).
Every role below exists as a Claude Code project subagent in `.claude/agents/<agent>.md`, and every skill as a project skill in
`.claude/skills/<skill>/SKILL.md`. Each agent preloads its skills through the `skills:` frontmatter field. How to use the team: `CLAUDE.md`.

It reflects the owner decisions of 2026-11-27 and 2026-11-28 (`docs/11-risks-and-open-questions.md`):
- primary ICP = intro-NLP students, with Tolstoy readers reached through the character network;
- enhancement = character network + emotion arc, then semantic search;
- one Claude feature ("Explain this score") behind a Netlify Function, decided 2026-11-28; it is small, so no separate LLM-ops role; its API cost is a line for finance-analyst;
- React; Netlify team **Digitalbuilder2026**; ship both the Classroom and Cleaned models.

Brains (models), personas and knowledge folders for every agent: `docs/agent-brains.md`.

**Tiers:** *Core* agents build and own deliverables. *Advisory* agents are read-only reviewers consulted at gates or by the orchestrator.
Two coordination agents sit on top: **orchestrator** (any question → combined expert answer) and **team-builder** (the meta agent that creates and improves agents and skills).

## 1. Roster (one-line job descriptions)


### Leadership

| ID | Agent | Role | Tier | Job description | Key docs |
|---|---|---|---|---|---|
| A01 | `engagement-lead` | **Engagement Lead / Orchestrator of delivery** | Core | Runs the engagement for the consultant: sequences the work, assigns tasks to agents, enforces the definition of done and owner decisions. | 00, 10, 11 |

### Business

| ID | Agent | Role | Tier | Job description | Key docs |
|---|---|---|---|---|---|
| A02 | `product-strategist` | **Product Strategist** | Core | Owns the product vision, the v1.0 → v1.2 roadmap and scope trade-offs for the War & Peace Word Atlas. | 00, 08, 11 |
| A03 | `icp-researcher` | **ICP & User Researcher** | Core | Validates the primary ICP (intro-NLP students) and secondary segments through interviews and prototype tests, then turns them into personas and jobs-to-be-done. | 02 |
| A04 | `learning-designer` | **Learning-Design (Pedagogy) Expert** | Advisory | Makes sure the app teaches embeddings well: learning goals, explainer sequence, classroom and presenter use for instructors. | 02, 03 |

### Domain

| ID | Agent | Role | Tier | Job description | Key docs |
|---|---|---|---|---|---|
| A05 | `tolstoy-expert` | **Tolstoy & Russian Literature Expert** | Advisory | Checks literary accuracy: characters and aliases, the Maude translation, Book and Epilogue structure, spoiler boundaries, and how the emotion arc is read. | 01, 08 |
| A06 | `dh-methodologist` | **Digital Humanities Methodologist** | Advisory | Keeps the 'distant reading' methods sound and reproducible, and writes the methods rationale for the Methods page. | 01, 05, 08 |

### Technical

| ID | Agent | Role | Tier | Job description | Key docs |
|---|---|---|---|---|---|
| A07 | `software-architect` | **Software Architect** | Core | Owns the static-first architecture, the data contract and the cross-agent technical decisions (React + Vite + TS, no runtime Python, Claude only server-side). | 04, 06 |
| A08 | `nlp-scientist` | **NLP / Computational Linguistics Scientist** | Core | Designs and evaluates the NLP: Word2Vec Classroom vs Cleaned models, the character network (NER), the emotion arc and semantic search. | 01, 05, 08 |
| A09 | `ml-pipeline-engineer` | **ML / Data Pipeline Engineer** | Core | Builds the deterministic Python pipeline `pipeline/build_assets.py` that turns pg2600.txt into versioned web artifacts and parity fixtures. | 05, 04 |
| A10 | `search-engineer` | **Search & Retrieval Engineer** | Core | Builds the 'Why?' passage index and v1.2 semantic passage search (sentence embeddings + Transformers.js). | 04, 08 |
| A11 | `dataviz-specialist` | **Data Visualization Specialist** | Core | Designs and builds the PCA map, heatmap, character network and emotion-arc charts with D3, accessibly and in both themes. | 03, 04, 08 |

### Design

| ID | Agent | Role | Tier | Job description | Key docs |
|---|---|---|---|---|---|
| A12 | `ux-designer` | **UX/UI Designer (Claude Design)** | Core | Designs the prototype and design tokens in Claude Design for the ICP, then hands it off to Claude Code. | 02, 03 |

### Technical

| ID | Agent | Role | Tier | Job description | Key docs |
|---|---|---|---|---|---|
| A13 | `frontend-engineer` | **Frontend Engineer (React)** | Core | Implements the React app from the design handoff: vector worker, URL state, all views and tabs. | 03, 04 |
| A14 | `accessibility-specialist` | **Accessibility Specialist** | Core | Audits and fixes the app against WCAG 2.2 AA, including keyboard search, screen-reader chart fallbacks and contrast. | 00, 03 |
| A15 | `performance-engineer` | **Web Performance Engineer** | Advisory | Keeps the app fast on school Chromebooks and Wi-Fi: payload budget, int8 vectors, lazy loading and Lighthouse targets. | 04, 07 |
| A16 | `qa-engineer` | **QA & Test Engineer** | Core | Owns the test strategy and gates: notebook parity, pipeline sanity checks, Playwright smoke tests and axe accessibility tests. | 04, 05, 06 |

### Operations

| ID | Agent | Role | Tier | Job description | Key docs |
|---|---|---|---|---|---|
| A17 | `devops-engineer` | **DevOps / Release Engineer** | Core | Runs GitHub (branches, protection, CI) and Netlify (team Digitalbuilder2026, netlify.toml, previews, production) end to end. | 06, 07 |
| A18 | `security-engineer` | **Security Engineer** | Advisory | Hardens the static site and the supply chain: headers, dependency and secret scanning, safe CI. | 06, 07 |
| A19 | `analytics-analyst` | **Analytics & Measurement Analyst** | Advisory | Defines KPIs and privacy-friendly measurement (queries per session, share-link opens) and reports on the ICP's validation signals. | 02, 07 |
| A20 | `technical-writer` | **Technical Writer** | Core | Writes the README, Methods page, CLAUDE.md and in-app explainer copy, and keeps the docs/ folder current. | 00, 01, 06 |

### Finance

| ID | Agent | Role | Tier | Job description | Key docs |
|---|---|---|---|---|---|
| A21 | `finance-analyst` | **Finance & Cost Analyst** | Advisory | Models costs (Netlify plan, bandwidth, build minutes, Claude usage), the consultant's budget and fees, and the ROI of each roadmap item. | 07, 11 |

### Legal

| ID | Agent | Role | Tier | Job description | Key docs |
|---|---|---|---|---|---|
| A22 | `ip-counsel` | **IP & Copyright Counsel** | Advisory | Clears the rights: Project Gutenberg license and trademark, the Maude translation's status, open-source and dataset licenses, and the repo LICENSE. | 11, 12 |
| A23 | `privacy-counsel` | **Privacy & Education-Compliance Counsel** | Advisory | Keeps student-facing use compliant (FERPA, COPPA, GDPR/CCPA), with cookieless analytics and a privacy notice. | 02, 11 |

### Ethics

| ID | Agent | Role | Tier | Job description | Key docs |
|---|---|---|---|---|---|
| A24 | `responsible-ai-advisor` | **Responsible-AI & Ethics Advisor** | Advisory | Prevents overclaiming and harm: honest uncertainty copy, bias-probe framing and the limits of a small-corpus model. | 01, 08, 11 |

### Marketing

| ID | Agent | Role | Tier | Job description | Key docs |
|---|---|---|---|---|---|
| A25 | `product-marketer` | **Product Marketing Manager** | Advisory | Owns positioning, messaging and launch for students, instructors and Tolstoy readers. | 02 |
| A26 | `community-marketer` | **Content, Community & SEO Marketer** | Advisory | Runs launch content, educator and community outreach (course communities, Reddit, Goodreads), and SEO or social previews. | 02, 07 |

### Leadership

| ID | Agent | Role | Tier | Job description | Key docs |
|---|---|---|---|---|---|
| A27 | `orchestrator` | **Orchestrator (any question → combined expert answer)** | Core | Takes any question, decides which experts to bring in, has them work together (in parallel, with a reconciliation round), and returns one combined answer. | README, expert-roster, 11 |
| A28 | `team-builder` | **Team Builder (meta agent)** | Core | Creates new expert agents and skills and improves existing ones, keeping the roster, CLAUDE.md and the validator in sync. | expert-roster, CLAUDE.md |

**Totals:** 28 agents (16 Core, 12 Advisory) and 37 shared skills.

## 2. Skills per agent

| ID | Agent | Skills (preloaded) |
|---|---|---|
| A01 | `engagement-lead` | `project-context`, `decision-and-risk-log`, `stakeholder-briefing`, `roadmap-prioritization`, `github-workflow`, `cost-modeling`, `expert-routing` |
| A02 | `product-strategist` | `project-context`, `decision-and-risk-log`, `stakeholder-briefing`, `roadmap-prioritization`, `icp-and-persona-research`, `claude-design-workflow`, `analytics-and-kpis`, `positioning-and-messaging` |
| A03 | `icp-researcher` | `project-context`, `icp-and-persona-research`, `user-interviews-and-usability-testing` |
| A04 | `learning-designer` | `project-context`, `icp-and-persona-research`, `user-interviews-and-usability-testing`, `learning-design`, `science-communication`, `privacy-and-education-compliance`, `responsible-ai-review` |
| A05 | `tolstoy-expert` | `project-context`, `literary-text-expertise`, `corpus-processing`, `ner-and-alias-resolution`, `sentiment-and-emotion-analysis`, `copyright-and-license-review`, `responsible-ai-review` |
| A06 | `dh-methodologist` | `project-context`, `literary-text-expertise`, `corpus-processing`, `word2vec-training-and-evaluation`, `sentiment-and-emotion-analysis`, `technical-documentation` |
| A07 | `software-architect` | `project-context`, `decision-and-risk-log`, `data-contract-design`, `react-vite-typescript`, `web-performance`, `code-review`, `security-hardening`, `technical-documentation` |
| A08 | `nlp-scientist` | `project-context`, `literary-text-expertise`, `corpus-processing`, `word2vec-training-and-evaluation`, `ner-and-alias-resolution`, `sentiment-and-emotion-analysis`, `semantic-search`, `responsible-ai-review` |
| A09 | `ml-pipeline-engineer` | `project-context`, `corpus-processing`, `word2vec-training-and-evaluation`, `ner-and-alias-resolution`, `data-contract-design`, `test-automation`, `github-workflow`, `github-actions-ci`, `technical-documentation` |
| A10 | `search-engineer` | `project-context`, `corpus-processing`, `semantic-search`, `data-contract-design`, `browser-vector-math` |
| A11 | `dataviz-specialist` | `project-context`, `sentiment-and-emotion-analysis`, `d3-data-visualization`, `accessibility-wcag` |
| A12 | `ux-designer` | `project-context`, `user-interviews-and-usability-testing`, `learning-design`, `d3-data-visualization`, `claude-design-workflow`, `accessibility-wcag` |
| A13 | `frontend-engineer` | `project-context`, `semantic-search`, `data-contract-design`, `browser-vector-math`, `d3-data-visualization`, `claude-design-workflow`, `react-vite-typescript`, `accessibility-wcag`, `web-performance`, `test-automation`, `code-review`, `github-workflow` |
| A14 | `accessibility-specialist` | `project-context`, `user-interviews-and-usability-testing`, `d3-data-visualization`, `accessibility-wcag`, `test-automation` |
| A15 | `performance-engineer` | `project-context`, `semantic-search`, `browser-vector-math`, `react-vite-typescript`, `web-performance`, `netlify-deployment` |
| A16 | `qa-engineer` | `project-context`, `word2vec-training-and-evaluation`, `data-contract-design`, `browser-vector-math`, `react-vite-typescript`, `accessibility-wcag`, `test-automation`, `code-review`, `github-workflow`, `github-actions-ci` |
| A17 | `devops-engineer` | `project-context`, `web-performance`, `test-automation`, `github-workflow`, `github-actions-ci`, `netlify-deployment`, `security-hardening`, `copyright-and-license-review`, `cost-modeling` |
| A18 | `security-engineer` | `project-context`, `code-review`, `github-actions-ci`, `netlify-deployment`, `security-hardening`, `privacy-and-education-compliance` |
| A19 | `analytics-analyst` | `project-context`, `privacy-and-education-compliance`, `analytics-and-kpis` |
| A20 | `technical-writer` | `project-context`, `stakeholder-briefing`, `learning-design`, `science-communication`, `github-workflow`, `copyright-and-license-review`, `technical-documentation` |
| A21 | `finance-analyst` | `project-context`, `decision-and-risk-log`, `stakeholder-briefing`, `roadmap-prioritization`, `netlify-deployment`, `cost-modeling` |
| A22 | `ip-counsel` | `project-context`, `decision-and-risk-log`, `stakeholder-briefing`, `copyright-and-license-review` |
| A23 | `privacy-counsel` | `project-context`, `decision-and-risk-log`, `stakeholder-briefing`, `privacy-and-education-compliance` |
| A24 | `responsible-ai-advisor` | `project-context`, `decision-and-risk-log`, `learning-design`, `science-communication`, `literary-text-expertise`, `responsible-ai-review` |
| A25 | `product-marketer` | `project-context`, `stakeholder-briefing`, `roadmap-prioritization`, `icp-and-persona-research`, `science-communication`, `claude-design-workflow`, `analytics-and-kpis`, `positioning-and-messaging`, `content-community-and-seo` |
| A26 | `community-marketer` | `project-context`, `icp-and-persona-research`, `science-communication`, `analytics-and-kpis`, `positioning-and-messaging`, `content-community-and-seo` |
| A27 | `orchestrator` | `project-context`, `decision-and-risk-log`, `stakeholder-briefing`, `expert-routing` |
| A28 | `team-builder` | `project-context`, `decision-and-risk-log`, `github-workflow`, `technical-documentation`, `agent-and-skill-authoring` |

## 3. Skill matrix: which agents use each skill

| Skill | What it covers | Used by | # |
|---|---|---|---|
| `project-context` | Project context for the War & Peace Word Atlas: where the facts, contracts and owner decisions live | **All agents** | 28 |
| `decision-and-risk-log` | Record decisions, risks and open questions in docs/11-risks-and-open-questions.md with date and owner | `engagement-lead`, `product-strategist`, `software-architect`, `finance-analyst`, `ip-counsel`, `privacy-counsel`, `responsible-ai-advisor`, `orchestrator`, `team-builder` | 9 |
| `stakeholder-briefing` | Write short owner-facing briefings: what was done, evidence, decisions needed | `engagement-lead`, `product-strategist`, `technical-writer`, `finance-analyst`, `ip-counsel`, `privacy-counsel`, `product-marketer`, `orchestrator` | 8 |
| `roadmap-prioritization` | Score and sequence features by value ÷ effort (RICE), manage scope and releases for the Word Atlas | `engagement-lead`, `product-strategist`, `finance-analyst`, `product-marketer` | 4 |
| `icp-and-persona-research` | Define and score customer segments, write personas and jobs-to-be-done for the Word Atlas ICP | `product-strategist`, `icp-researcher`, `learning-designer`, `product-marketer`, `community-marketer` | 5 |
| `user-interviews-and-usability-testing` | Plan, run and synthesize user interviews and prototype usability tests | `icp-researcher`, `learning-designer`, `ux-designer`, `accessibility-specialist` | 4 |
| `learning-design` | Pedagogy for teaching word embeddings: learning objectives, scaffolding, misconceptions, classroom and presenter use | `learning-designer`, `ux-designer`, `technical-writer`, `responsible-ai-advisor` | 4 |
| `science-communication` | Explain embeddings, cosine similarity, PCA and NLP results in plain English | `learning-designer`, `technical-writer`, `responsible-ai-advisor`, `product-marketer`, `community-marketer` | 5 |
| `literary-text-expertise` | Expert knowledge of War and Peace (Maude translation): characters and aliases, Book and Epilogue structure, translation quirks, spoiler boundaries | `tolstoy-expert`, `dh-methodologist`, `nlp-scientist`, `responsible-ai-advisor` | 4 |
| `corpus-processing` | Process the Project Gutenberg War and Peace text: strip boilerplate, segment Books and Chapters, rebuild paragraphs and sentences, build KWIC concordances | `tolstoy-expert`, `dh-methodologist`, `nlp-scientist`, `ml-pipeline-engineer`, `search-engineer` | 5 |
| `word2vec-training-and-evaluation` | Train, reproduce and evaluate gensim Word2Vec models (Classroom and Cleaned): determinism, parity with the notebook, neighbor stability, analogies | `dh-methodologist`, `nlp-scientist`, `ml-pipeline-engineer`, `qa-engineer` | 4 |
| `ner-and-alias-resolution` | Extract characters with spaCy NER, resolve aliases with a curated table, and build co-occurrence edges per Book for the character network | `tolstoy-expert`, `nlp-scientist`, `ml-pipeline-engineer` | 3 |
| `sentiment-and-emotion-analysis` | Score emotional tone per chapter (lexicon or classifier), smooth it, and validate it against close reading for the War and Peace emotion arc | `tolstoy-expert`, `dh-methodologist`, `nlp-scientist`, `dataviz-specialist` | 4 |
| `semantic-search` | Contextual semantic passage search: sentence embeddings (all-MiniLM-L6-v2), passage index, in-browser query embedding with Transformers.js, ranking evaluation | `nlp-scientist`, `search-engineer`, `frontend-engineer`, `performance-engineer` | 4 |
| `data-contract-design` | Define the versioned data contract between the Python pipeline and the React app: file names, JSON schemas, binary layouts | `software-architect`, `ml-pipeline-engineer`, `search-engineer`, `frontend-engineer`, `qa-engineer` | 5 |
| `browser-vector-math` | TypeScript vector math for the browser: cosine top-k, gensim-compatible 3COSADD analogy, PCA, Web Workers, int8 dequantization | `search-engineer`, `frontend-engineer`, `performance-engineer`, `qa-engineer` | 4 |
| `d3-data-visualization` | Design and build accessible D3 charts for the Word Atlas: PCA scatter, cosine heatmap, character force graph, emotion timeline | `dataviz-specialist`, `ux-designer`, `frontend-engineer`, `accessibility-specialist` | 4 |
| `claude-design-workflow` | Use Claude Design (Nov 2026) to create the Word Atlas UI: prompting, design tokens, variants, comments, /design and /design-sync, handoff to Claude Code | `ux-designer`, `frontend-engineer`, `product-strategist`, `product-marketer` | 4 |
| `react-vite-typescript` | Conventions for the React 18 + Vite + TypeScript app: structure, URL state, lazy tabs, data loading | `software-architect`, `frontend-engineer`, `performance-engineer`, `qa-engineer` | 4 |
| `accessibility-wcag` | WCAG 2.2 AA audits and fixes: axe, keyboard and screen-reader testing, accessible charts, contrast | `dataviz-specialist`, `ux-designer`, `frontend-engineer`, `accessibility-specialist`, `qa-engineer` | 5 |
| `web-performance` | Web performance for school Chromebooks and Wi-Fi: payload budgets, Lighthouse, caching, compression, lazy loading | `software-architect`, `frontend-engineer`, `performance-engineer`, `devops-engineer` | 4 |
| `test-automation` | Automated tests for the Word Atlas: pytest for the pipeline, Vitest parity and unit tests, Playwright smoke and axe tests in CI | `ml-pipeline-engineer`, `frontend-engineer`, `accessibility-specialist`, `qa-engineer`, `devops-engineer` | 5 |
| `code-review` | Review pull requests for correctness, data-contract compliance, security and simplicity before merge | `software-architect`, `frontend-engineer`, `qa-engineer`, `security-engineer` | 4 |
| `github-workflow` | Git and GitHub conventions for digitalbuilder2026/experts21: feature branches, Conventional Commits, PRs to main, branch protection, no force-push | `engagement-lead`, `ml-pipeline-engineer`, `frontend-engineer`, `qa-engineer`, `devops-engineer`, `technical-writer`, `team-builder` | 7 |
| `github-actions-ci` | GitHub Actions workflows for the Word Atlas: ci.yml (lint, test, build, e2e, axe) and build-data.yml (Python pipeline that regenerates public/data) | `ml-pipeline-engineer`, `qa-engineer`, `devops-engineer`, `security-engineer` | 4 |
| `netlify-deployment` | Deploy the Word Atlas on Netlify (team Digitalbuilder2026): Git-based continuous deployment, netlify.toml, Deploy Previews, headers, redirects, CLI or MCP | `performance-engineer`, `devops-engineer`, `security-engineer`, `finance-analyst` | 4 |
| `security-hardening` | Security for a static site and its supply chain: CSP and headers, dependency audit, secret scanning, CI permissions, XSS from corpus text | `software-architect`, `devops-engineer`, `security-engineer` | 3 |
| `privacy-and-education-compliance` | Privacy and student-data compliance (FERPA, COPPA, GDPR/CCPA): cookieless analytics, privacy notice, research consent | `security-engineer`, `analytics-analyst`, `privacy-counsel`, `learning-designer` | 4 |
| `copyright-and-license-review` | Rights clearance: Project Gutenberg license and trademark, public-domain status, translation, open-source, model and lexicon licenses, LICENSE and NOTICE files | `tolstoy-expert`, `technical-writer`, `ip-counsel`, `devops-engineer` | 4 |
| `cost-modeling` | Cost and budget modeling for the Word Atlas: Netlify plan, bandwidth and build minutes, GitHub Actions minutes, Claude plan usage, consultant fees, ROI per feature | `engagement-lead`, `devops-engineer`, `finance-analyst` | 3 |
| `analytics-and-kpis` | Define KPIs, privacy-friendly event design and dashboards to validate the ICP and measure the Word Atlas | `product-strategist`, `analytics-analyst`, `product-marketer`, `community-marketer` | 4 |
| `technical-documentation` | Write and maintain the technical docs: README, Methods page, CLAUDE.md, data schema docs, docs/ folder | `dh-methodologist`, `software-architect`, `ml-pipeline-engineer`, `technical-writer`, `team-builder` | 5 |
| `positioning-and-messaging` | Positioning, value propositions and launch messaging for the Word Atlas by segment | `product-strategist`, `product-marketer`, `community-marketer` | 3 |
| `content-community-and-seo` | Launch content, community and educator outreach, and SEO and social previews for the Word Atlas | `product-marketer`, `community-marketer` | 2 |
| `responsible-ai-review` | Responsible-AI review: prevent overclaiming, frame bias probes, show uncertainty, apply spoiler-safe defaults, respect the limits of a small-corpus model | `nlp-scientist`, `responsible-ai-advisor`, `learning-designer`, `tolstoy-expert` | 4 |
| `expert-routing` | Route any question to the right experts in this team, brief them, run them in parallel, resolve conflicts and merge their work into one answer | `orchestrator`, `engagement-lead` | 2 |
| `agent-and-skill-authoring` | Create, update and validate Claude Code project subagents (.claude/agents/*.md) and skills (.claude/skills/<name>/SKILL.md) for this team, and keep the roster and CLAUDE.md in sync | `team-builder` | 1 |

## 4. Most-shared skills

- `project-context`: 28 agents
- `decision-and-risk-log`: 9 agents
- `stakeholder-briefing`: 8 agents
- `github-workflow`: 7 agents
- `icp-and-persona-research`: 5 agents
- `science-communication`: 5 agents
- `corpus-processing`: 5 agents
- `data-contract-design`: 5 agents

## 5. Review gates (when the engagement lead calls advisors)

- **ICP sign-off:** icp-researcher, learning-designer, product-marketer
- **Design review:** ux-designer, accessibility-specialist, learning-designer, tolstoy-expert
- **Data/NLP review:** dh-methodologist, nlp-scientist, responsible-ai-advisor, tolstoy-expert
- **Pre-launch:** accessibility-specialist, performance-engineer, qa-engineer, security-engineer, ip-counsel, privacy-counsel
- **Launch:** product-marketer, community-marketer, analytics-analyst
- **Budget check:** finance-analyst

Build order and contracts: `docs/10-agent-team.md`. To change the team, use the **team-builder** agent, then run `python3 scripts/validate_team.py`.
