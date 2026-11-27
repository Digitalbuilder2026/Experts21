---
name: accessibility-wcag
description: "WCAG 2.2 AA audits and fixes: axe, keyboard and screen-reader testing, accessible charts, contrast. Use when building or reviewing any UI, chart or copy."
---

# Accessibility (WCAG 2.2 AA)

## Checklist for this app
- **Keyboard:** everything is reachable; visible focus; search is focused on load; tabs follow the ARIA tabs pattern; Escape closes drawers and tooltips; no keyboard traps.
- **Screen readers:** a live region announces result counts ("5 neighbors for love"); charts have a title, a summary and a table fallback; scores are read as text ("0.85, high").
- **Contrast:** text ≥ 4.5:1, large text and UI components ≥ 3:1, in **both** themes; heatmap cell labels pick the light or dark text color automatically.
- **Target size** ≥ 24×24 CSS px (2.2 SC 2.5.8); focus not obscured (2.4.11).
- **Motion:** respect `prefers-reduced-motion`.
- **Language:** `lang="en"`; accented names are fine.
- **Zoom:** usable at 200%, with reflow at 320 px.

## Testing
- Automated: `@axe-core/playwright` on every view in CI. Zero serious or critical violations.
- Manual: keyboard pass plus NVDA or VoiceOver for the Neighbors, Map and Characters views.

Report each issue as: WCAG SC, location, impact, fix.
