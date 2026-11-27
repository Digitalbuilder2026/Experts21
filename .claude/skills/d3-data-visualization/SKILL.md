---
name: d3-data-visualization
description: "Design and build accessible D3 charts for the Word Atlas: PCA scatter, cosine heatmap, character force graph, emotion timeline. Use when creating, styling or reviewing any chart."
---

# D3 data visualization

## Charts and encodings
- **PCA scatter:** position = PC1/PC2 (label the explained variance on each axis); color = the user's "team" (categorical, ≤ 4 hues); direct labels with collision avoidance; hover/focus tooltip shows the word, count and nearest neighbor.
- **Cosine heatmap:** diverging scale from −1 to 1 centered at 0, cell labels at 2 decimals, symmetric order (cluster order when possible).
- **Character network:** force-directed layout; node area ∝ mentions; edge width ∝ co-occurrence; Book slider filters by `byBook`; spoiler-safe mode limits data to the selected Book; click a node to open the detail panel.
- **Emotion arc:** x = chapter index with Book bands; y = z-score; show the smoothed line plus faint raw points; emotion selector; annotations for the 10 validation events.

## Rules
- Colors come from the design tokens (CSS variables), and charts must work in light and dark themes.
- Never rely on color alone: add labels, patterns or shape.
- Every chart has a visible title, a one-line takeaway, and a **table fallback** (toggle or visually hidden) for screen readers.
- Keyboard: nodes and points are focusable with arrow navigation; Escape closes tooltips.
- Respect `prefers-reduced-motion`: stop the force simulation animation and use instant transitions.
- Export as PNG/SVG for the "share in a presentation" job.
