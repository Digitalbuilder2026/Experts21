---
name: sentiment-and-emotion-analysis
description: "Score emotional tone per chapter (lexicon or classifier), smooth it, and validate it against close reading for the War and Peace emotion arc. Use when building or reviewing the emotion arc."
---

# Sentiment and emotion analysis

## Method (default: transparent lexicon)
- Use VADER compound for polarity and the NRC Emotion Lexicon for 8 emotions (anger, anticipation, disgust, fear, joy, sadness, surprise, trust).
- Unit: chapter (365). Normalize the score per 1,000 tokens; z-score across chapters.
- Smoothing: centered rolling mean over 5 chapters. Show both the raw and the smoothed series.
- Optional comparison: a transformer emotion classifier on sentences, averaged per chapter. Only add it if the license allows redistribution of the outputs.

## Output `emotion.json`
`[{book, chapter, idx, tokens, polarity, emotions:{joy:..}, smoothed:{...}}]` plus `meta` (lexicon versions and licenses).

## Validation
- Pick 10 known high and low points (e.g. the Battle of Austerlitz, the Rostóv hunt, Moscow burning, Prince Andrew's death, the epilogue). Check that the direction agrees; report the hit rate.
- War chapters inflate negative scores because of military vocabulary, not authorial tone. Show that caveat in the UI.

## Licensing
The NRC lexicon has its own terms (free for research and education). Confirm them with `copyright-and-license-review` before shipping.
