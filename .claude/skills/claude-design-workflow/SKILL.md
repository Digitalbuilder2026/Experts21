---
name: claude-design-workflow
description: "Use Claude Design (Nov 2026) to create the Word Atlas UI: prompting, design tokens, variants, comments, /design and /design-sync, handoff to Claude Code. Use when designing UI or importing a design into the repo."
---

# Claude Design workflow

## Where it lives (verify in `docs/12` links)
- Claude Design is an Artifact template in Claude (chat: Output → Design; or the Artifacts tab) and in Claude Code (`/design` creates, edits or imports; `/design-sync` syncs a design system).
- **The standalone claude.ai/design closes 2026-12-14.** Don't start new work there.

## Flow
1. Define the tokens first (color, type, spacing; light "parchment" and dark "ink" themes).
2. Attach the context: `docs/02-icp.md` §5, the feature table in `docs/00`, and the notebook PCA/heatmap screenshots.
3. Prompt with **goal + layout + content + audience**. Use the prompt pack in `docs/03-claude-design.md` §3 (P1–P5) and ask for 2–3 variants.
4. Iterate: chat for structural changes, inline comments for component-level ones (if a comment is missed, paste it into chat), direct canvas edits for visual tweaks.
5. Ask Claude to review the design for accessibility, contrast and 360 px mobile.
6. Share for ICP feedback (view or comment access).
7. **Export → Handoff to Claude Code** ("Send to Claude Code Web" or the local agent), into a feature branch. **Don't** use Export → Netlify; we deploy from Git.

## Handoff checklist
Tokens exported as CSS variables; mobile and desktop artboards; empty, loading and error states; component inventory (SearchBox, NeighborList, ScoreBar, WhyDrawer, ScatterMap, Heatmap, AnalogyBuilder, CharacterGraph, EmotionArc, ModelSwitch).

## Limits
No version history (ask to "save and try a different approach"); multi-person editing is basic; usage counts against the shared plan limits.
