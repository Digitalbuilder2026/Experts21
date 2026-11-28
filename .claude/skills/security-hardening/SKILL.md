---
name: security-hardening
description: "Security for a static site and its supply chain: CSP and headers, dependency audit, secret scanning, CI permissions, XSS from corpus text. Use when reviewing security or adding dependencies, headers or workflows."
---

# Security hardening

## Threat model (static site + one Netlify Function that calls Claude)
The risks are supply chain (npm/pip packages), XSS through rendered corpus text or URL params, leaked tokens in CI, and a defaced deploy through a compromised GitHub account.

## Controls
- **Headers:** CSP as in `netlify-deployment` (no `unsafe-eval`; `wasm-unsafe-eval` only for Transformers.js), `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy` (camera, microphone and geolocation off), and `frame-ancestors 'self'`.
- **XSS:** render passages as text nodes; never `innerHTML`. Validate and clamp URL params (word ≤ 40 characters, matched against the vocab).
- **Dependencies:** `npm audit --omit=dev` and `pip-audit` in CI; Dependabot; review new dependencies (maintainers, size, license).
- **Secrets:** none are needed. Turn on GitHub secret scanning and push protection; keep `.env*` in `.gitignore`.
- **CI:** least-privilege `permissions:`; no `pull_request_target` with checkout of untrusted code; pinned actions.
- **Accounts:** 2FA on GitHub and Netlify; branch protection on `main`.

Report findings as: severity, location, exploit scenario, fix.
