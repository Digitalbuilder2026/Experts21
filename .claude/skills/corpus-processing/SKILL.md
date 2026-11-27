---
name: corpus-processing
description: "Process the Project Gutenberg War and Peace text: strip boilerplate, segment Books and Chapters, rebuild paragraphs and sentences, build KWIC concordances. Use when reading, cleaning, splitting or indexing pg2600.txt."
---

# Corpus processing (`pg2600.txt`)

## Facts
- UTF-8 with CRLF line endings; 66,041 lines; about 566K tokens.
- Book text lies between `*** START OF THE PROJECT GUTENBERG EBOOK WAR AND PEACE ***` (line 30) and `*** END OF …` (line 65,691).
- The table of contents comes first. The narrative starts at the **second** `BOOK ONE: 1805` (around line 832).
- Lines are hard-wrapped at about 70 characters; blank lines separate paragraphs.

## Steps
1. Read with `encoding="utf-8"` (universal newlines handle CRLF). Slice between the markers; drop everything before the second `BOOK ONE`.
2. Headings: `^BOOK [A-Z]+: ` / `^FIRST EPILOGUE` / `^SECOND EPILOGUE` → book id; `^CHAPTER [IVXLC]+$` → chapter id.
3. Paragraphs: join consecutive non-blank lines with a single space.
4. Sentences: `nltk.sent_tokenize` (resources `punkt` + `punkt_tab`), keeping the original casing.
5. IDs: `b{book}.c{chapter}.p{para}.s{sent}`. Keep them stable, because the UI and the passage index depend on them.
6. KWIC: for a token, return the sentence IDs plus a ±60-character window; cap at 50 per word.

## Classroom parity mode
For the Classroom model, **don't clean**. Reproduce the notebook exactly: the raw file, `simple_preprocess(line)` per physical line, keep lines with more than one token, cap at 2M tokens (expected: 50,797 lines, 553,334 tokens).

## Pitfalls
- `simple_preprocess` keeps accents unless `deacc=True`. Keep an accent display map.
- Don't strip "Project Gutenberg" from the Classroom model's input, since that breaks parity. Strip it everywhere else.
