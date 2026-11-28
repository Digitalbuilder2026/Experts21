# 07: Deploying on Netlify

## 1. Three ways to connect (pick **A**)
| Option | How | When |
|---|---|---|
| **A. Git-based continuous deployment** | Netlify team **Digitalbuilder2026** → Add new project → Import from GitHub → `digitalbuilder2026/experts21`, branch `main` | **Production.** Every merge deploys; PRs get Deploy Previews |
| B. Netlify CLI from Claude Code | `npx netlify@latest init` (signs in, installs Netlify agent skills, adds the Netlify MCP server, links the folder), then `netlify deploy` (draft) or `netlify deploy --prod` | First setup, manual drafts |
| C. Netlify MCP server | `claude mcp add --transport http netlify https://mcp.netlify.com/mcp` | Lets agents create projects, set env vars, and read deploy logs |

Other notes:
- `netlify deploy --allow-anonymous` makes a temporary URL that is **deleted after 1 hour unless claimed**. It's for agent smoke tests only.
- Netlify recommends **Node 24+** for the CLI and agent tooling.
- ⚠️ In the current cloud session, the Netlify MCP connector **needs authorization** (the owner must connect it in claude.ai connector settings) before an agent can use option C.
- The Claude Design "Export → Netlify" button exists, but it bypasses Git. Don't use it for this project.

## 2. `netlify.toml` (starting point)
```toml
[build]
  command = "npm run build"
  publish = "dist"

[build.environment]
  NODE_VERSION = "24"

[functions]
  directory = "netlify/functions"   # this is also the default

# SPA fallback so deep links like /?w=war work
[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200

[[headers]]
  for = "/data/*"
  [headers.values]
    Cache-Control = "public, max-age=31536000, immutable"   # use hashed filenames, or version the data folder
[[headers]]
  for = "/*"
  [headers.values]
    X-Content-Type-Options = "nosniff"
    Referrer-Policy = "strict-origin-when-cross-origin"
```
Use versioned data paths (`/data/v1/…`) so the immutable cache is safe.

## 3. Functions (one function: `/api/explain`, which calls Claude; owner decision 2026-11-28)
- Languages: **TypeScript, JavaScript and Go only**. The default directory is `netlify/functions/`. The modern signature is
  `export default async (req: Request, context: Context) => Response`, with `export const config: Config = { path: "/api/explain" }`.
- Environment variables: set them in the Netlify UI, CLI (`netlify env:set ANTHROPIC_API_KEY …`) or API, and read them with `process.env`. Mark them as secret, and scope them to Functions.
  Some runtime variables (e.g. `AWS_LAMBDA_JS_RUNTIME`) **can't** be set in `netlify.toml`.
- Check the current execution time limits and payload limits in the docs before you design streaming. Synchronous functions have a time limit, so keep LLM calls short or stream them.

## 4. Post-deploy checklist
- [ ] The production URL loads in under 2.5 s LCP on mobile (Lighthouse); `/data/*` is served gzip or brotli
- [ ] A deep link opens the correct state; a refresh doesn't 404
- [ ] Deploy Previews appear on PRs
- [ ] Rename the site (e.g. `war-and-peace-atlas.netlify.app`), and add a custom domain if wanted
- [ ] Functions: rate-limited and erroring safely when the key is missing
