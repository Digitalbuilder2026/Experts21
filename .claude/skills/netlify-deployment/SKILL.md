---
name: netlify-deployment
description: "Deploy the Word Atlas on Netlify (team Digitalbuilder2026): Git-based continuous deployment, netlify.toml, Deploy Previews, headers, redirects, CLI or MCP. Use when configuring, deploying or debugging Netlify."
---

# Netlify deployment

## Setup (owner decision: team **Digitalbuilder2026**)
- **Recommended:** Git-based continuous deployment. In Netlify, Add new project → Import from GitHub → `digitalbuilder2026/experts21`, branch `main`. PRs get Deploy Previews.
- CLI: `npx netlify@latest init` (sign-in, agent skills, MCP, link), `netlify deploy` (draft), `netlify deploy --prod`.
- MCP: `claude mcp add --transport http netlify https://mcp.netlify.com/mcp`.
- **One Function:** `netlify/functions/explain.ts` at `/api/explain`. Its only secret is `ANTHROPIC_API_KEY` (Netlify env var, scope Functions, marked secret). Optional `CLAUDE_MODEL`.

## `netlify.toml`
```toml
[build]
  command = "npm run build"
  publish = "dist"
[build.environment]
  NODE_VERSION = "24"
[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200
[[headers]]
  for = "/data/*"
  [headers.values]
    Cache-Control = "public, max-age=31536000, immutable"
[[headers]]
  for = "/*"
  [headers.values]
    X-Content-Type-Options = "nosniff"
    Referrer-Policy = "strict-origin-when-cross-origin"
    Content-Security-Policy = "default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; script-src 'self' 'wasm-unsafe-eval'; connect-src 'self' https://huggingface.co https://cdn-lfs.huggingface.co"
```
The `connect-src` Hugging Face hosts are needed only for v1.2 Transformers.js model downloads; self-hosting the model removes them. Data paths must be versioned (`/data/v1/…`) so the immutable cache is safe.

## Post-deploy checks
The production URL loads; a deep link survives a refresh; `/data/*` is compressed; Lighthouse meets the budgets; previews appear on PRs.
Anonymous deploys (`--allow-anonymous`) expire in 1 hour unless claimed. Use them for smoke tests only.
