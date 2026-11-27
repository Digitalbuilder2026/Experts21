---
name: analytics-and-kpis
description: "Define KPIs, privacy-friendly event design and dashboards to validate the ICP and measure the Word Atlas. Use when setting goals, instrumenting events or reporting usage."
---

# Analytics and KPIs

## North star
**Insightful sessions:** sessions with ≥ 5 queries **or** ≥ 1 "Why?" drawer opened.

## KPIs
- Activation: % of sessions that run a first query within 30 s.
- Engagement: queries per session; tabs used; "Why?" open rate.
- Sharing: share-link copies; visits from shared links (`?w=` present on landing).
- Segment signal: Characters/Emotion tab use (segment C) vs Compare/Analogy/Map (segment A).
- Quality: % of queries that are out of vocabulary (feeds the spelling and accent fixes).
- Performance: LCP and INP from Lighthouse CI.

## Event design (aggregate, cookieless; see `privacy-and-education-compliance`)
`query{tab, model, inVocab}`, `open_why`, `share_copy`, `tab_view{tab}`, `model_switch`. No free text and no user IDs.

## Reporting
A monthly one-page report covering the KPI trend, the top out-of-vocabulary words, segment mix, and one recommendation. Use `stakeholder-briefing` format.
