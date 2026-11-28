---
name: github-actions-ci
description: "GitHub Actions workflows for the Word Atlas: ci.yml (lint, test, build, e2e, axe) and build-data.yml (Python pipeline that regenerates public/data). Use when creating or fixing CI."
---

# GitHub Actions CI

## `.github/workflows/ci.yml`
Triggers: `pull_request`, `push` to `main`.
Steps: checkout → `actions/setup-node` (Node 24, npm cache) → `npm ci` → `npm run lint` → `npm run test` → `npm run build` → Playwright with the browsers installed (`--trace off`) → axe.

## `.github/workflows/build-data.yml`
Triggers: changes to `pipeline/**` or `data/raw/**`, and `workflow_dispatch`.
Steps: checkout → `actions/setup-python` (3.12, pip cache) → `pip install -r pipeline/requirements.txt` → `python -m spacy download en_core_web_sm` (if NER is used) → `PYTHONHASHSEED=0 python pipeline/build_assets.py` → `pytest pipeline/tests` → open a PR with the regenerated `public/data` (don't push to `main` directly).

## Rules
- `permissions:` least privilege (`contents: read`; add `pull-requests: write` only to the data workflow).
- Pin action major versions; CI needs no secrets (the explain function is tested with a fake Claude client). Never echo tokens.
- Cache pip and npm; set a timeout of 30 minutes or less per job.
