# 10: Expert Agent Team (build team)

> This is the *build* team. The full advisory roster (business, legal, finance, marketing…) and the shared skill matrix are in [`expert-roster.md`](expert-roster.md).

## Roster
| Agent | Owns | Reads | Produces | Done when |
|---|---|---|---|---|
| **Orchestrator / PM** | Sequencing, scope, owner check-ins | All | Task board, PR merge plan | Definition of done in `00` is met |
| **Product & ICP** | `02-icp.md` → final ICP, naming, copy | 00, 01, 02 | Approved ICP, UX copy deck, success metrics | Owner signs off on the ICP |
| **Designer (Claude Design)** | Prototype + tokens | 02, 03, 04 | Claude Design project, handoff bundle | Handoff checklist (`03` §4) complete |
| **Data / ML engineer** | `pipeline/` | 01, 04, 05 | `build_assets.py`, artifacts, `parity.json`, tests | Parity + sanity tests pass |
| **Frontend engineer** | `src/` | 03, 04 | SPA, vector worker, charts | Vitest parity, Playwright + axe pass, Lighthouse targets met |
| **NLP engineer** | Enhancements | 05, 08 | Characters, passages, emotion arc, (semantic search) | Features live behind tabs; Methods page updated |
| **DevOps** | GitHub + Netlify | 06, 07 | CI workflows, `netlify.toml`, site, env vars | Prod URL live, previews on PRs |
| **QA / Reviewer** | Quality gate | All | Review comments, test plan, a11y audit | No open blocking issues |

## Dependency order
```
Product(ICP) ─► Designer ─► Frontend ─────────────┐
Data/ML (can start in parallel) ─► NLP ───────────┼─► QA ─► DevOps (prod)
DevOps (repo + Netlify skeleton, can start early) ┘
```
The Data/ML agent and the DevOps skeleton can start **in parallel** with ICP/Design. Frontend waits for the design handoff and the `vocab.json` + `vectors` contract.

## Contracts between agents (freeze early)
1. **Data contract** (`04` §3): file names, binary layout (little-endian Float32, row = vocab index, L2-normalized), and JSON schemas. The Data agent publishes `public/data/v1/schema.md`.
2. **Design tokens:** CSS variables exported from Claude Design.
3. **URL state:** `w`, `cmp`, `a`,`b`,`c`, `set`, `tab`, `model`, `book`.

## Brief template for each agent
> You are the <ROLE> for "War & Peace Word Atlas". Read `docs/00-project-brief.md` and <FILES>. Your deliverable: <DELIVERABLE>.
> Constraints: static-first (no Python at runtime), no LLM feature, React + Vite + TS, parity with the notebook's classroom model, WCAG 2.2 AA,
> work on a feature branch and open a PR to `main`. Report: what you built, test results, open questions for the owner.
