// Apply a saved light/dark choice before first paint (kept outside index.html for the CSP).
try { var t = localStorage.getItem("theme"); if (t) document.documentElement.dataset.theme = t; } catch (e) {}
