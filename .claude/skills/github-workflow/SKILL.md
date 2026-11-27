---
name: github-workflow
description: "Git and GitHub conventions for digitalbuilder2026/experts21: feature branches, Conventional Commits, PRs to main, branch protection, no force-push. Use when committing, branching, opening or merging PRs."
---

# GitHub workflow

- Repo: `digitalbuilder2026/experts21`. `main` = production, which Netlify auto-deploys.
- **Branches:** `feat/<area>`, `fix/<area>`, `chore/<area>`, `docs/<area>`; one task per branch. Claude Code cloud sessions use their assigned `claude/*` branch.
- **Commits:** Conventional Commits (`feat: add analogy worker`), small and focused, and never containing secrets, `.env` or gensim `.model`/`.npy` files.
- **PRs:** a description stating what, why, how it was tested, and screenshots for UI. Link the docs section. A Netlify Deploy Preview must be green.
- **Merge:** CI green + one review (`code-review`) + owner approval. Squash-merge.
- **Never** force-push shared branches, rewrite `main` history, or push to `main` without the owner's explicit permission.
- If a push is rejected because the remote has new commits: fetch and merge, don't force.
