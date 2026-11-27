---
name: responsible-ai-review
description: "Responsible-AI review: prevent overclaiming, frame bias probes, show uncertainty, apply spoiler-safe defaults, respect the limits of a small-corpus model. Use when reviewing copy, features or results before release."
---

# Responsible-AI review

## Checks
1. **Overclaiming:** does any copy imply understanding, meaning or truth? Rewrite it as "learned contexts". Scores are never "accuracy".
2. **Uncertainty:** low-frequency (< 20) and unstable (seed Jaccard < 0.5) words are flagged in the UI; analogy results carry the caveat.
3. **Bias probe (if built):** the gender axis (he − she) is framed as "what this 19th-century novel in a 1920s translation associates", not as facts about people. Show the method, avoid ranking people, and include a note on historical context.
4. **Representation:** the text has period stereotypes (nationalities, gender, class). Don't present the associations as endorsements. Add a content note on the Methods page.
5. **Character data:** historical figures are depicted fictionally; label them as such.
6. **Spoilers:** spoiler-safe mode is on by default in the Characters and Emotion views.
7. **Transparency:** the Methods page states the data, methods and limits, with links to the code.

## Output
A list of issues with severity, location, a suggested rewrite or fix, and the role that should fix it.
