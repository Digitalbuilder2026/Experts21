---
name: ner-and-alias-resolution
description: "Extract characters with spaCy NER, resolve aliases with a curated table, and build co-occurrence edges per Book for the character network. Use when building or checking the character network data."
---

# NER and alias resolution

## Pipeline
1. Run spaCy `en_core_web_sm` (fast) or `en_core_web_trf` (accurate) on the **original-case** paragraphs from `corpus-processing`.
2. Keep `PERSON` spans. Strip titles (Prince, Princess, Count, Countess, Monsieur, Mademoiselle, Mr., Madame) into a separate field.
3. Resolve each span through `pipeline/aliases.yaml` (canonical id → aliases; seeded from `literary-text-expertise`). The match is case-insensitive and accent-insensitive.
4. Ambiguous surnames (Bolkónski, Rostóv, Kurágin): resolve them to the nearest explicit full name in the same paragraph, else mark them `unresolved`. **Never guess.**
5. Edges: two characters co-occur when both appear in the same paragraph. Weight = count, also stored per Book.

## Output `characters.json`
```json
{"nodes":[{"id":"pierre","label":"Pierre","aliases":["Bezúkhov"],"mentions":{"total":0,"byBook":{}}}],
 "edges":[{"s":"pierre","t":"natasha","w":0,"byBook":{}}],
 "meta":{"unit":"paragraph","ner":"en_core_web_sm x.y","resolvedShare":0.0}}
```

## Quality gates
- Report `resolvedShare` (resolved PERSON spans ÷ all PERSON spans). Target ≥ 0.85 for the top 60 characters.
- Spot-check 50 random resolutions; the Literature expert reviews the top 20 nodes and edges.
- Keep historical figures (Napoleon, Kutúzov) but tag them `historical: true`.
