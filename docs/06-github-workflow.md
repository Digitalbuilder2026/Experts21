# 06: GitHub Workflow with Claude Code

## Repo
- `digitalbuilder2026/experts21`. The default branch is `main`, which **Netlify deploys to production**.
- The original notebook lives on Colab: `Digitalbuilder2026/Intro-to-NLP/Build_Your_Own_Word2Vec_Final.ipynb`. Copy it to
  `pipeline/notebooks/` for provenance.

## Branching and PRs
- One feature branch per agent task, e.g. `feat/design-shell`, `feat/vectors-worker`, `feat/character-network`, `chore/pipeline`.
- Open a PR into `main` → Netlify **Deploy Preview** → review (human + `/code-review`) → merge → production deploy.
- Claude Code cloud sessions develop on their assigned `claude/*` branch and open PRs only when asked.
  Don't force-push shared branches; protect `main` (require CI to pass and one review).
- Use Conventional Commits (`feat:`, `fix:`, `docs:`, `chore:`), with small PRs scoped to one component or one pipeline step.

## CI (GitHub Actions)
| Workflow | Trigger | Jobs |
|---|---|---|
| `ci.yml` | PR, push to main | `npm ci`, `npm run lint`, `npm run test` (Vitest parity), `npm run build`, Playwright smoke + axe |
| `build-data.yml` | changes to `pipeline/**` or `data/raw/**`, or manual | set up Python 3.12, `pip install -r pipeline/requirements.txt`, `PYTHONHASHSEED=0 python pipeline/build_assets.py`, `pytest`, then open a PR with the regenerated `public/data` |

## Claude Code practices
- Put a `CLAUDE.md` at the repo root covering the stack, commands (`npm run dev/test/build`, `python pipeline/build_assets.py`), the "no secrets in the client" rule, and the parity-test rule.
- Bring the Claude Design handoff in with `/design` (import) and keep tokens synced with `/design-sync`.
- Never commit `.env`; Netlify holds the secrets (see `07`).
- Large files: the raw text (3.2 MB) and the vectors (≤ 3 MB) are fine in Git. Avoid committing `.model` files from gensim (`.npy` sidecars); regenerate them instead.
