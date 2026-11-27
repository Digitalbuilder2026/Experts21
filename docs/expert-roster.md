# Expert Roster and Skill Matrix

This is the full set of experts a consultant needs to advise on, and build, the **War & Peace Word Atlas** (see `docs/00-project-brief.md`).
Each role is meant to become one agent. The **skills** are defined once and shared: §3 shows which agents use each skill, and §2 lists each agent's skills.

It reflects the owner decisions of 2026-11-27 (`docs/11-risks-and-open-questions.md`): primary ICP = intro-NLP students, with Tolstoy readers
reached through the character network; enhancement = character network + emotion arc, then semantic search; **no LLM feature**; React;
Netlify team **Digitalbuilder2026**; ship both the Classroom and Cleaned models. Because there is no LLM feature, there is no prompt-engineering or LLM-ops
role, and Claude usage appears only as a cost line (Claude Design + Claude Code) for the Finance agent.

**Tiers:** *Core* agents build and own deliverables continuously. *Advisory* agents are consulted at gates (design review, pre-launch, legal and cost checks).

## 1. Roster (one-line job descriptions)


### Leadership

| ID | Role | Tier | Job description | Key docs |
|---|---|---|---|---|
| A01 | **Engagement Lead / Orchestrator** | Core | Runs the engagement for the consultant: sequences the work, assigns tasks to agents, enforces the definition of done and owner decisions. | 00, 10, 11 |

### Business

| ID | Role | Tier | Job description | Key docs |
|---|---|---|---|---|
| A02 | **Product Strategist** | Core | Owns the product vision, the v1.0 → v1.2 roadmap and scope trade-offs for the War & Peace Word Atlas. | 00, 08, 11 |
| A03 | **ICP & User Researcher** | Core | Validates the primary ICP (intro-NLP students) and secondary segments through interviews and prototype tests, then turns them into personas and jobs-to-be-done. | 02 |
| A04 | **Learning-Design (Pedagogy) Expert** | Advisory | Makes sure the app teaches embeddings well: learning goals, explainer sequence, classroom and presenter use for instructors. | 02, 03 |

### Domain

| ID | Role | Tier | Job description | Key docs |
|---|---|---|---|---|
| A05 | **Tolstoy & Russian Literature Expert** | Advisory | Checks literary accuracy: characters and aliases, the Maude translation, Book and Epilogue structure, spoiler boundaries, and how the emotion arc is read. | 01, 08 |
| A06 | **Digital Humanities Methodologist** | Advisory | Keeps the 'distant reading' methods sound and reproducible, and writes the methods rationale for the Methods page. | 01, 05, 08 |

### Technical

| ID | Role | Tier | Job description | Key docs |
|---|---|---|---|---|
| A07 | **Software Architect** | Core | Owns the static-first architecture, the data contract and the cross-agent technical decisions (React + Vite + TS, no runtime Python, no LLM). | 04, 06 |
| A08 | **NLP / Computational Linguistics Scientist** | Core | Designs and evaluates the NLP: Word2Vec Classroom vs Cleaned models, the character network (NER), the emotion arc and semantic search. | 01, 05, 08 |
| A09 | **ML / Data Pipeline Engineer** | Core | Builds the deterministic Python pipeline `pipeline/build_assets.py` that turns pg2600.txt into versioned web artifacts and parity fixtures. | 05, 04 |
| A10 | **Search & Retrieval Engineer** | Core | Builds the 'Why?' passage index and v1.2 semantic passage search (sentence embeddings + Transformers.js). | 04, 08 |
| A11 | **Data Visualization Specialist** | Core | Designs and builds the PCA map, heatmap, character network and emotion-arc charts with D3, accessibly and in both themes. | 03, 04, 08 |

### Design

| ID | Role | Tier | Job description | Key docs |
|---|---|---|---|---|
| A12 | **UX/UI Designer (Claude Design)** | Core | Designs the prototype and design tokens in Claude Design for the ICP, then hands it off to Claude Code. | 02, 03 |

### Technical

| ID | Role | Tier | Job description | Key docs |
|---|---|---|---|---|
| A13 | **Frontend Engineer (React)** | Core | Implements the React app from the design handoff: vector worker, URL state, all views and tabs. | 03, 04 |
| A14 | **Accessibility Specialist** | Core | Audits and fixes the app against WCAG 2.2 AA, including keyboard search, screen-reader chart fallbacks and contrast. | 00, 03 |
| A15 | **Web Performance Engineer** | Advisory | Keeps the app fast on school Chromebooks and Wi-Fi: payload budget, int8 vectors, lazy loading and Lighthouse targets. | 04, 07 |
| A16 | **QA & Test Engineer** | Core | Owns the test strategy and gates: notebook parity, pipeline sanity checks, Playwright smoke tests and axe accessibility tests. | 04, 05, 06 |

### Operations

| ID | Role | Tier | Job description | Key docs |
|---|---|---|---|---|
| A17 | **DevOps / Release Engineer** | Core | Runs GitHub (branches, protection, CI) and Netlify (team Digitalbuilder2026, netlify.toml, previews, production) end to end. | 06, 07 |
| A18 | **Security Engineer** | Advisory | Hardens the static site and the supply chain: headers, dependency and secret scanning, safe CI. | 06, 07 |
| A19 | **Analytics & Measurement Analyst** | Advisory | Defines KPIs and privacy-friendly measurement (queries per session, share-link opens) and reports on the ICP's validation signals. | 02, 07 |
| A20 | **Technical Writer** | Core | Writes the README, Methods page, CLAUDE.md and in-app explainer copy, and keeps the docs/ folder current. | 00, 01, 06 |

### Finance

| ID | Role | Tier | Job description | Key docs |
|---|---|---|---|---|
| A21 | **Finance & Cost Analyst** | Advisory | Models costs (Netlify plan, bandwidth, build minutes, Claude usage), the consultant's budget and fees, and the ROI of each roadmap item. | 07, 11 |

### Legal

| ID | Role | Tier | Job description | Key docs |
|---|---|---|---|---|
| A22 | **IP & Copyright Counsel** | Advisory | Clears the rights: Project Gutenberg license and trademark, the Maude translation's status, open-source and dataset licenses, and the repo LICENSE. | 11, 12 |
| A23 | **Privacy & Education-Compliance Counsel** | Advisory | Keeps student-facing use compliant (FERPA, COPPA, GDPR/CCPA), with cookieless analytics and a privacy notice. | 02, 11 |

### Ethics

| ID | Role | Tier | Job description | Key docs |
|---|---|---|---|---|
| A24 | **Responsible-AI & Ethics Advisor** | Advisory | Prevents overclaiming and harm: honest uncertainty copy, bias-probe framing and the limits of a small-corpus model. | 01, 08, 11 |

### Marketing

| ID | Role | Tier | Job description | Key docs |
|---|---|---|---|---|
| A25 | **Product Marketing Manager** | Advisory | Owns positioning, messaging and launch for students, instructors and Tolstoy readers. | 02 |
| A26 | **Content, Community & SEO Marketer** | Advisory | Runs launch content, educator and community outreach (course communities, Reddit, Goodreads), and SEO or social previews. | 02, 07 |

**Totals:** 26 roles (14 Core, 12 Advisory) and 35 shared skills.

## 2. Skills per agent

| ID | Role | Skills |
|---|---|---|
| A01 | Engagement Lead / Orchestrator | `project-context`, `decision-and-risk-log`, `stakeholder-briefing`, `roadmap-prioritization`, `github-workflow`, `cost-modeling` |
| A02 | Product Strategist | `project-context`, `decision-and-risk-log`, `stakeholder-briefing`, `roadmap-prioritization`, `icp-and-persona-research`, `claude-design-workflow`, `analytics-and-kpis`, `positioning-and-messaging` |
| A03 | ICP & User Researcher | `project-context`, `icp-and-persona-research`, `user-interviews-and-usability-testing` |
| A04 | Learning-Design (Pedagogy) Expert | `project-context`, `icp-and-persona-research`, `user-interviews-and-usability-testing`, `learning-design`, `science-communication`, `privacy-and-education-compliance`, `responsible-ai-review` |
| A05 | Tolstoy & Russian Literature Expert | `project-context`, `literary-text-expertise`, `corpus-processing`, `ner-and-alias-resolution`, `sentiment-and-emotion-analysis`, `copyright-and-license-review`, `responsible-ai-review` |
| A06 | Digital Humanities Methodologist | `project-context`, `literary-text-expertise`, `corpus-processing`, `word2vec-training-and-evaluation`, `sentiment-and-emotion-analysis`, `technical-documentation` |
| A07 | Software Architect | `project-context`, `decision-and-risk-log`, `data-contract-design`, `react-vite-typescript`, `web-performance`, `code-review`, `security-hardening`, `technical-documentation` |
| A08 | NLP / Computational Linguistics Scientist | `project-context`, `literary-text-expertise`, `corpus-processing`, `word2vec-training-and-evaluation`, `ner-and-alias-resolution`, `sentiment-and-emotion-analysis`, `semantic-search`, `responsible-ai-review` |
| A09 | ML / Data Pipeline Engineer | `project-context`, `corpus-processing`, `word2vec-training-and-evaluation`, `ner-and-alias-resolution`, `data-contract-design`, `test-automation`, `github-workflow`, `github-actions-ci`, `technical-documentation` |
| A10 | Search & Retrieval Engineer | `project-context`, `corpus-processing`, `semantic-search`, `data-contract-design`, `browser-vector-math` |
| A11 | Data Visualization Specialist | `project-context`, `sentiment-and-emotion-analysis`, `d3-data-visualization`, `accessibility-wcag` |
| A12 | UX/UI Designer (Claude Design) | `project-context`, `user-interviews-and-usability-testing`, `learning-design`, `d3-data-visualization`, `claude-design-workflow`, `accessibility-wcag` |
| A13 | Frontend Engineer (React) | `project-context`, `semantic-search`, `data-contract-design`, `browser-vector-math`, `d3-data-visualization`, `claude-design-workflow`, `react-vite-typescript`, `accessibility-wcag`, `web-performance`, `test-automation`, `code-review`, `github-workflow` |
| A14 | Accessibility Specialist | `project-context`, `user-interviews-and-usability-testing`, `d3-data-visualization`, `accessibility-wcag`, `test-automation` |
| A15 | Web Performance Engineer | `project-context`, `semantic-search`, `browser-vector-math`, `react-vite-typescript`, `web-performance`, `netlify-deployment` |
| A16 | QA & Test Engineer | `project-context`, `word2vec-training-and-evaluation`, `data-contract-design`, `browser-vector-math`, `react-vite-typescript`, `accessibility-wcag`, `test-automation`, `code-review`, `github-workflow`, `github-actions-ci` |
| A17 | DevOps / Release Engineer | `project-context`, `web-performance`, `test-automation`, `github-workflow`, `github-actions-ci`, `netlify-deployment`, `security-hardening`, `copyright-and-license-review`, `cost-modeling` |
| A18 | Security Engineer | `project-context`, `code-review`, `github-actions-ci`, `netlify-deployment`, `security-hardening`, `privacy-and-education-compliance` |
| A19 | Analytics & Measurement Analyst | `project-context`, `privacy-and-education-compliance`, `analytics-and-kpis` |
| A20 | Technical Writer | `project-context`, `stakeholder-briefing`, `learning-design`, `science-communication`, `github-workflow`, `copyright-and-license-review`, `technical-documentation` |
| A21 | Finance & Cost Analyst | `project-context`, `decision-and-risk-log`, `stakeholder-briefing`, `roadmap-prioritization`, `netlify-deployment`, `cost-modeling` |
| A22 | IP & Copyright Counsel | `project-context`, `decision-and-risk-log`, `stakeholder-briefing`, `copyright-and-license-review` |
| A23 | Privacy & Education-Compliance Counsel | `project-context`, `decision-and-risk-log`, `stakeholder-briefing`, `privacy-and-education-compliance` |
| A24 | Responsible-AI & Ethics Advisor | `project-context`, `decision-and-risk-log`, `learning-design`, `science-communication`, `literary-text-expertise`, `responsible-ai-review` |
| A25 | Product Marketing Manager | `project-context`, `stakeholder-briefing`, `roadmap-prioritization`, `icp-and-persona-research`, `science-communication`, `claude-design-workflow`, `analytics-and-kpis`, `positioning-and-messaging`, `content-community-and-seo` |
| A26 | Content, Community & SEO Marketer | `project-context`, `icp-and-persona-research`, `science-communication`, `analytics-and-kpis`, `positioning-and-messaging`, `content-community-and-seo` |

## 3. Skill matrix: which agents use each skill

| ID | Skill | What it covers | Used by | # |
|---|---|---|---|---|
| S01 | `project-context` | Read docs/ (brief, decisions, contracts) before acting; respect the owner decisions in 11 | **All agents** | 26 |
| S02 | `decision-and-risk-log` | Record decisions, risks and open questions in docs/11 with date and owner | A01 Engagement Lead / Orchestrator, A02 Product Strategist, A07 Software Architect, A21 Finance & Cost Analyst, A22 IP & Copyright Counsel, A23 Privacy & Education-Compliance Counsel, A24 Responsible-AI & Ethics Advisor | 7 |
| S03 | `stakeholder-briefing` | Write short owner-facing summaries: what was done, evidence, what is needed from the owner | A01 Engagement Lead / Orchestrator, A02 Product Strategist, A20 Technical Writer, A21 Finance & Cost Analyst, A22 IP & Copyright Counsel, A23 Privacy & Education-Compliance Counsel, A25 Product Marketing Manager | 7 |
| S04 | `roadmap-prioritization` | Score features by value ÷ effort (RICE), sequence releases, manage scope | A01 Engagement Lead / Orchestrator, A02 Product Strategist, A21 Finance & Cost Analyst, A25 Product Marketing Manager | 4 |
| S05 | `icp-and-persona-research` | Define segments, score them, and write personas and jobs-to-be-done | A02 Product Strategist, A03 ICP & User Researcher, A04 Learning-Design (Pedagogy) Expert, A25 Product Marketing Manager, A26 Content, Community & SEO Marketer | 5 |
| S06 | `user-interviews-and-usability-testing` | Plan and run interviews and prototype tasks; synthesize findings | A03 ICP & User Researcher, A04 Learning-Design (Pedagogy) Expert, A12 UX/UI Designer (Claude Design), A14 Accessibility Specialist | 4 |
| S07 | `learning-design` | Learning objectives, scaffolded explainers, misconception handling (e.g. 'similar ≠ same meaning') | A04 Learning-Design (Pedagogy) Expert, A12 UX/UI Designer (Claude Design), A20 Technical Writer, A24 Responsible-AI & Ethics Advisor | 4 |
| S08 | `science-communication` | Explain cosine similarity, PCA and embeddings in plain English with the 'word address' metaphor | A04 Learning-Design (Pedagogy) Expert, A20 Technical Writer, A24 Responsible-AI & Ethics Advisor, A25 Product Marketing Manager, A26 Content, Community & SEO Marketer | 5 |
| S09 | `literary-text-expertise` | War and Peace characters, aliases, structure, translation notes, spoiler boundaries | A05 Tolstoy & Russian Literature Expert, A06 Digital Humanities Methodologist, A08 NLP / Computational Linguistics Scientist, A24 Responsible-AI & Ethics Advisor | 4 |
| S10 | `corpus-processing` | Gutenberg boilerplate stripping, Book/Chapter segmentation, paragraphs, sentences (punkt), KWIC | A05 Tolstoy & Russian Literature Expert, A06 Digital Humanities Methodologist, A08 NLP / Computational Linguistics Scientist, A09 ML / Data Pipeline Engineer, A10 Search & Retrieval Engineer | 5 |
| S11 | `word2vec-training-and-evaluation` | gensim training, determinism (workers=1, PYTHONHASHSEED), stability across seeds, neighbors and analogies | A06 Digital Humanities Methodologist, A08 NLP / Computational Linguistics Scientist, A09 ML / Data Pipeline Engineer, A16 QA & Test Engineer | 4 |
| S12 | `ner-and-alias-resolution` | spaCy NER plus a curated alias table → character nodes and co-occurrence edges per Book | A05 Tolstoy & Russian Literature Expert, A08 NLP / Computational Linguistics Scientist, A09 ML / Data Pipeline Engineer | 3 |
| S13 | `sentiment-and-emotion-analysis` | Lexicon or classifier emotion scoring per chapter, smoothing, validation against close reading | A05 Tolstoy & Russian Literature Expert, A06 Digital Humanities Methodologist, A08 NLP / Computational Linguistics Scientist, A11 Data Visualization Specialist | 4 |
| S14 | `semantic-search` | Sentence embeddings (MiniLM), passage index, Transformers.js query embedding, ranking evaluation | A08 NLP / Computational Linguistics Scientist, A10 Search & Retrieval Engineer, A13 Frontend Engineer (React), A15 Web Performance Engineer | 4 |
| S15 | `data-contract-design` | Versioned JSON schemas and binary layout (LE Float32, L2-normalized, int8) between pipeline and app | A07 Software Architect, A09 ML / Data Pipeline Engineer, A10 Search & Retrieval Engineer, A13 Frontend Engineer (React), A16 QA & Test Engineer | 5 |
| S16 | `browser-vector-math` | TypeScript cosine top-k, 3COSADD analogy (excluding inputs), PCA, Web Workers | A10 Search & Retrieval Engineer, A13 Frontend Engineer (React), A15 Web Performance Engineer, A16 QA & Test Engineer | 4 |
| S17 | `d3-data-visualization` | Scatter, heatmap, force graph and timeline charts; theming, tooltips, table fallbacks | A11 Data Visualization Specialist, A12 UX/UI Designer (Claude Design), A13 Frontend Engineer (React), A14 Accessibility Specialist | 4 |
| S18 | `claude-design-workflow` | Claude Design prompting, tokens, variants, comments, /design and /design-sync, handoff to Claude Code | A12 UX/UI Designer (Claude Design), A13 Frontend Engineer (React), A02 Product Strategist, A25 Product Marketing Manager | 4 |
| S19 | `react-vite-typescript` | React 18 + Vite + TS app structure, URL state, lazy routes and tabs | A07 Software Architect, A13 Frontend Engineer (React), A15 Web Performance Engineer, A16 QA & Test Engineer | 4 |
| S20 | `accessibility-wcag` | WCAG 2.2 AA audits, axe, keyboard and screen-reader testing, accessible charts | A11 Data Visualization Specialist, A12 UX/UI Designer (Claude Design), A13 Frontend Engineer (React), A14 Accessibility Specialist, A16 QA & Test Engineer | 5 |
| S21 | `web-performance` | Lighthouse, payload budgets, caching headers, lazy loading, compression | A07 Software Architect, A13 Frontend Engineer (React), A15 Web Performance Engineer, A17 DevOps / Release Engineer | 4 |
| S22 | `test-automation` | pytest, Vitest parity fixtures, Playwright smoke + axe in CI | A09 ML / Data Pipeline Engineer, A13 Frontend Engineer (React), A14 Accessibility Specialist, A16 QA & Test Engineer, A17 DevOps / Release Engineer | 5 |
| S23 | `code-review` | Review PRs for correctness, contracts and simplicity before merge | A07 Software Architect, A13 Frontend Engineer (React), A16 QA & Test Engineer, A18 Security Engineer | 4 |
| S24 | `github-workflow` | Feature branches, Conventional Commits, PRs to main, branch protection, no force-push | A01 Engagement Lead / Orchestrator, A09 ML / Data Pipeline Engineer, A13 Frontend Engineer (React), A16 QA & Test Engineer, A17 DevOps / Release Engineer, A20 Technical Writer | 6 |
| S25 | `github-actions-ci` | ci.yml and build-data.yml workflows, caching, artifact PRs | A09 ML / Data Pipeline Engineer, A16 QA & Test Engineer, A17 DevOps / Release Engineer, A18 Security Engineer | 4 |
| S26 | `netlify-deployment` | netlify.toml, Git-based continuous deployment, CLI or MCP, Deploy Previews, headers, redirects | A15 Web Performance Engineer, A17 DevOps / Release Engineer, A18 Security Engineer, A21 Finance & Cost Analyst | 4 |
| S27 | `security-hardening` | Security headers, dependency audit, secret scanning, CI permissions | A07 Software Architect, A17 DevOps / Release Engineer, A18 Security Engineer | 3 |
| S28 | `privacy-and-education-compliance` | FERPA, COPPA, GDPR/CCPA review; cookieless analytics; privacy notice | A18 Security Engineer, A19 Analytics & Measurement Analyst, A23 Privacy & Education-Compliance Counsel, A04 Learning-Design (Pedagogy) Expert | 4 |
| S29 | `copyright-and-license-review` | Gutenberg license/trademark, public domain, translation rights, OSS and model licenses (e.g. MiniLM), LICENSE/NOTICE | A05 Tolstoy & Russian Literature Expert, A20 Technical Writer, A22 IP & Copyright Counsel, A17 DevOps / Release Engineer | 4 |
| S30 | `cost-modeling` | Netlify plan, bandwidth and build-minute costs, Claude usage, consultant budget, ROI per feature | A01 Engagement Lead / Orchestrator, A17 DevOps / Release Engineer, A21 Finance & Cost Analyst | 3 |
| S31 | `analytics-and-kpis` | KPI definitions, event design, dashboards for ICP validation | A02 Product Strategist, A19 Analytics & Measurement Analyst, A25 Product Marketing Manager, A26 Content, Community & SEO Marketer | 4 |
| S32 | `technical-documentation` | README, Methods page, CLAUDE.md, data-contract schema docs | A06 Digital Humanities Methodologist, A07 Software Architect, A09 ML / Data Pipeline Engineer, A20 Technical Writer | 4 |
| S33 | `positioning-and-messaging` | Positioning statement, value props per segment, launch copy | A02 Product Strategist, A25 Product Marketing Manager, A26 Content, Community & SEO Marketer | 3 |
| S34 | `content-community-and-seo` | Launch posts, educator outreach, community etiquette, meta tags and OG images | A25 Product Marketing Manager, A26 Content, Community & SEO Marketer | 2 |
| S35 | `responsible-ai-review` | Flag overclaiming, frame bias probes, uncertainty UI, spoiler-safe defaults | A08 NLP / Computational Linguistics Scientist, A24 Responsible-AI & Ethics Advisor, A04 Learning-Design (Pedagogy) Expert, A05 Tolstoy & Russian Literature Expert | 4 |

## 4. Most-shared skills (build these first)

- `project-context`: 26 agents
- `decision-and-risk-log`: 7 agents
- `stakeholder-briefing`: 7 agents
- `github-workflow`: 6 agents
- `icp-and-persona-research`: 5 agents
- `science-communication`: 5 agents
- `corpus-processing`: 5 agents
- `data-contract-design`: 5 agents

## 5. How to turn this into agents

1. Package each skill as one reusable skill file (e.g. `.claude/skills/<skill-name>/SKILL.md`). Write it once and reference it from every agent that uses it (§3).
2. Give each agent definition (e.g. `.claude/agents/<role>.md`) the one-line job above as its description, the key docs to read, and its skill list (§2).
3. Add `project-context` to every agent so all of them start from `docs/00-project-brief.md` and the owner decisions in `docs/11`.
4. The Engagement Lead (A01) calls Advisory agents at these gates: **ICP sign-off** (A03, A04, A25), **design review** (A12, A14, A04, A05), **data/NLP review** (A06, A08, A24, A05),
   **pre-launch** (A14, A15, A16, A18, A22, A23), **launch** (A25, A26, A19), **budget check** (A21).
5. The build order and contracts are in `docs/10-agent-team.md`.
