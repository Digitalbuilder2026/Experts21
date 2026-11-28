---
name: cost-modeling
description: "Cost and budget modeling for the Word Atlas: Netlify plan, bandwidth and build minutes, GitHub Actions minutes, Claude plan usage, consultant fees, ROI per feature. Use when estimating costs, budgets or pricing the engagement. Not financial advice."
---

# Cost modeling

> Estimates for planning. Check current prices on the vendors' pricing pages before quoting; they change.

## Cost lines
| Line | Driver | Notes |
|---|---|---|
| Netlify hosting | bandwidth (GB/month), build minutes, deploy previews, function invocations | Static site plus one function (`/api/explain`). Estimate payload per visit (~1–3 MB; +23 MB if Search loads the model) × visits |
| GitHub Actions | minutes per PR (CI ~5–10 min; data build ~10–20 min) | Public repos are typically free; private repos use the plan's minutes |
| Claude (Design + Code) | shared plan usage limits | |
| Claude API ("Explain this score") | explanations per month × tokens | Owner's Anthropic key; default model claude-opus-5-5 (override with `CLAUDE_MODEL`); set a spend limit in the Anthropic Console |
| Domain (optional) | yearly | |
| Consultant / agent time | hours × rate | Per role, per phase |

## Method
1. Build low / base / high scenarios (e.g. 500 / 5,000 / 50,000 visits a month).
2. Bandwidth = visits × average payload. Flag when a free-tier limit would be crossed and which feature drives it (usually the v1.2 model download, so self-host or cache it).
3. ROI per roadmap item: (expected ICP value or portfolio value) ÷ (agent-days + run cost).
4. Present: a table, assumptions and their sources, and the break-points that would change the plan.
