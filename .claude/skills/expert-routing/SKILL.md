---
name: expert-routing
description: "Route any question to the right experts in this team, brief them, run them in parallel, resolve conflicts and merge their work into one answer. Use when a question spans several domains or the user asks the team, the experts, or the orchestrator."
---

# Expert routing

## Routing table (agent names = `.claude/agents/*.md`)
| Topic signals | Experts |
|---|---|
| strategy, scope, roadmap, "should we", priorities | product-strategist, engagement-lead, finance-analyst |
| who is it for, users, personas, interviews | icp-researcher, learning-designer, product-marketer |
| teaching, students, instructors, explainers | learning-designer, technical-writer, responsible-ai-advisor |
| Tolstoy, characters, Books, spoilers, translation | tolstoy-expert, dh-methodologist |
| model, embeddings, Word2Vec, NER, emotion, NLP | nlp-scientist, ml-pipeline-engineer, dh-methodologist |
| pipeline, Python, data files, retraining | ml-pipeline-engineer, software-architect, qa-engineer |
| search, passages, "Why?", Transformers.js | search-engineer, nlp-scientist, performance-engineer |
| charts, map, heatmap, network, timeline | dataviz-specialist, accessibility-specialist, ux-designer |
| UI, design, Claude Design, layout | ux-designer, frontend-engineer, accessibility-specialist |
| React, frontend code, bugs | frontend-engineer, qa-engineer, software-architect |
| architecture, data contract, tech choices | software-architect, ml-pipeline-engineer, frontend-engineer |
| accessibility, WCAG | accessibility-specialist, ux-designer, qa-engineer |
| speed, payload, Lighthouse | performance-engineer, frontend-engineer, devops-engineer |
| tests, CI, quality | qa-engineer, devops-engineer |
| GitHub, Netlify, deploy, release | devops-engineer, security-engineer, performance-engineer |
| security | security-engineer, devops-engineer, software-architect |
| analytics, KPIs, metrics | analytics-analyst, product-strategist, privacy-counsel |
| cost, budget, pricing, fees | finance-analyst, devops-engineer, engagement-lead |
| copyright, license, Gutenberg | ip-counsel, tolstoy-expert |
| privacy, students' data, FERPA, GDPR | privacy-counsel, security-engineer, analytics-analyst |
| ethics, bias, overclaiming | responsible-ai-advisor, nlp-scientist, learning-designer |
| marketing, launch, positioning, SEO | product-marketer, community-marketer, analytics-analyst |
| docs, README, methods | technical-writer, dh-methodologist |
| new agents or skills, team changes | team-builder |

## Procedure
Run this procedure wherever the Agent tool is available: as the orchestrator agent (`claude --agent orchestrator`) or in the main conversation (`/expert-routing <question>`).
1. **Frame:** restate the question in one line; name the deliverable; note constraints (owner decisions in `docs/11`).
2. **Select 2–6 experts.** Use the routing table, add any domain the question implies (a launch question touches legal and privacy too), and drop experts who add nothing. For trivial questions, use one expert.
3. **Brief each one:** the question, why they're involved, what to return (findings with evidence, recommendation, open questions, confidence), files to read, word limit (~300).
4. **Run them in parallel** with the Agent tool (one call per expert in the same turn). Wait for all of them.
5. **Reconcile:** list agreements and conflicts. For a material conflict, run a second round: send each side the other's argument and ask for a resolution, or ask the most relevant expert to referee.
6. **Synthesize one answer** (`stakeholder-briefing` format): the answer first, then the key points with attribution ("per ip-counsel"), decisions needed, risks, next steps, and which experts contributed.
