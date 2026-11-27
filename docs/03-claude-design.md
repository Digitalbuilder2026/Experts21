# 03: Using Claude Design for the UI

## 1. Current state of the product (verified 2026-11-27, see `12-sources.md`)
- Claude Design creates designs, interactive prototypes and one-pagers by chat, with a canvas. It is now **one of the Artifact
  templates in Claude**, available on Free, Pro, Max, Ultra, Team and Enterprise plans.
- You can use it **in a chat** (Output → Design), from the **Artifacts tab**, or **in Claude Code** (`/design` to create, edit, or sync;
  `/design-sync` to pull a design system in from a repo).
- ⚠️ The **standalone claude.ai/design closes on 2026-12-14**. Start new work in Claude (chat, Artifacts, or Claude Code), not the standalone site.
- **Export options:** .zip, PDF, PPTX, Google Slides, standalone HTML, send to tools (**including Netlify**, Vercel, Lovable, v0…),
  and **Handoff to Claude Code** ("Send to local coding agent" or "Send to Claude Code Web"). The handoff bundle carries design intent,
  so Claude Code continues from the design instead of a screenshot.
- Usage counts against the normal plan limits (it is shared with Claude Code).
- **Known limitations:** no version history (ask Claude to "save what we have and try a different approach"); multi-person editing is basic;
  inline comments are sometimes not picked up (paste them into chat instead); large repos are better linked from Claude Code.

## 2. Recommended flow for this project
1. **Design system first.** Ask for a small token set: color, type and spacing. The repo has none yet, so define it in Claude Design.
   Later, run `/design-sync` from Claude Code so the code and the design share the same tokens.
2. **Give context.** Attach `02-icp.md` (the ICP and its design implications), the feature table from `00-project-brief.md`, and a screenshot
   of the notebook's PCA plot and heatmap.
3. **Prompt by goal + layout + content + audience** (format recommended by Anthropic). Ask for **2–3 variants**, then iterate.
4. **Review** for accessibility, contrast and mobile at 360 px (Claude can audit its own design).
5. **Share** with 3–5 ICP users for comments (view or comment access).
6. **Handoff → Claude Code Web** into this repo, on a feature branch. Do **not** use "Export to Netlify" for production; we want a Git-based deploy so the NLP pipeline and CI stay in the repo.

## 3. Prompt pack (copy, then adjust)
**P1, App shell:**
> Design a responsive web app called "War & Peace Word Atlas" for intro-NLP students exploring a Word2Vec model trained on Tolstoy's
> War and Peace. Layout: a top bar with the title and a model switch (Classroom / Cleaned); a large central search box; below it, tabs for
> Neighbors, Compare, Analogy, Map, Characters. Content: a neighbor list with cosine bars, a frequency badge and a low-confidence flag for rare
> words; on each result, a "Why?" drawer showing 3 passages where the words co-occur. Audience: students on laptops and Chromebooks; must work on
> mobile at 360 px. Tone: literary, curious, honest. Serif display type with a clean sans body; a parchment-light theme and an ink-dark theme.

**P2, Map view:** a 2-D PCA scatter of a user-chosen word set (8–15 words), colored by user "teams", with a heatmap toggle, hover tooltips,
a table fallback for screen readers, and an export-PNG button.

**P3, Analogy view:** "B − A + C" builder with three inputs and 5 ranked results, plus an honest callout: "Small books make weak analogies.
Here is why king − man + woman ≠ queen in this model."

**P4, Characters (NLP enhancement):** a force-directed character co-occurrence network with a slider for Book (1–15, Epilogues),
spoiler-safe mode, and a node detail panel (aliases, mentions, top neighbors).

**P5, Empty, loading and error states:** word not in the vocabulary (suggest the nearest spelling, and accent-insensitive matching), vectors loading, no results.

## 4. Handoff checklist (for the Design → Frontend agents)
- [ ] Design tokens named and exported (CSS variables), with light and dark themes
- [ ] Every view has mobile and desktop artboards
- [ ] Empty, loading and error states designed
- [ ] Component inventory listed (SearchBox, NeighborList, ScoreBar, WhyDrawer, ScatterMap, Heatmap, AnalogyBuilder, CharacterGraph, ModelSwitch)
- [ ] Handoff sent to Claude Code with the instruction to build against the stack in `04-architecture.md`
