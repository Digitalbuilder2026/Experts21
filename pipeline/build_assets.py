"""Build every static data file the War & Peace Word Atlas loads.

Reproduce (from the repo root; Python 3.12+ with pipeline/requirements.txt installed):
    PYTHONHASHSEED=0 python pipeline/build_assets.py

Outputs go to public/data/v1/ (see public/data/v1/schema.md, written by this script):
  classroom/       notebook-exact model (seed 42, 5 epochs)       <- parity with the notebook
  classroom-10ep/  same input, 10 epochs                          <- the notebook's STEP 11 experiment
  cleaned/         Gutenberg boilerplate removed, real sentences, accents folded
  shared/          sentences, word->sentence index (split by first two letters), books, characters, emotion arc
"""
from __future__ import annotations

import argparse
import hashlib
import json
import math
import re
import sys
import time
import unicodedata
from collections import Counter, defaultdict
from itertools import combinations
from pathlib import Path

import gensim
import numpy as np
import yaml
from gensim.models import Word2Vec
from gensim.parsing.preprocessing import STOPWORDS
from gensim.utils import simple_preprocess

ROOT = Path(__file__).resolve().parents[1]
CORPUS = ROOT / "data" / "raw" / "pg2600.txt"
ALIASES = ROOT / "pipeline" / "aliases.yaml"
OUT = ROOT / "public" / "data" / "v1"

PARAMS = dict(vector_size=100, window=5, min_count=5, sg=1, negative=5, workers=1)
SEED = 42
STABILITY_SEEDS = [1, 2, 3, 4, 5]
TOKEN_CAP = 2_000_000
CHUNK = 500  # sentences per passage file (small, for slow connections)

BOOK_RE = re.compile(r"^(BOOK [A-Z]+(?:: .*)?|FIRST EPILOGUE(?:: .*)?|SECOND EPILOGUE)\s*$")
CHAPTER_RE = re.compile(r"^CHAPTER [IVXLC]+\s*$")
ABBREV = r"(?<!\bMr)(?<!\bMrs)(?<!\bDr)(?<!\bSt)(?<!\bMme)(?<!\bMlle)(?<!\bM)"
SENT_SPLIT = re.compile(ABBREV + r"(?<=[.!?])[\"”’']?\s+(?=[\"“‘'(]?[A-Z])")


def log(*a):
    print(*a, flush=True)


def fold(s: str) -> str:
    """Strip accents: Natásha -> Natasha."""
    return "".join(c for c in unicodedata.normalize("NFD", s) if unicodedata.category(c) != "Mn")


# ----------------------------------------------------------------------------- corpus
def classroom_sentences():
    """Exactly the notebook's loader: simple_preprocess per physical line, keep >1 token, 2M cap."""
    sents, total = [], 0
    with open(CORPUS, encoding="utf-8", errors="ignore") as f:
        for line in f:
            toks = simple_preprocess(line)
            if len(toks) > 1:
                sents.append(toks)
                total += len(toks)
            if total >= TOKEN_CAP:
                break
    return sents, total


def book_structure():
    """Strip the Gutenberg header/footer and table of contents; return paragraphs with Book/Chapter."""
    lines = CORPUS.read_text(encoding="utf-8").splitlines()
    start = next(i for i, l in enumerate(lines) if l.startswith("*** START OF"))
    end = next(i for i, l in enumerate(lines) if l.startswith("*** END OF"))
    book_one = [i for i in range(start, end) if lines[i].strip() == "BOOK ONE: 1805"]
    assert len(book_one) >= 2, "expected the table of contents and the narrative"
    body = lines[book_one[1]:end]

    books, paragraphs, buf = [], [], []
    book, chapter = -1, -1

    def flush():
        if buf and book >= 0 and chapter >= 0:
            paragraphs.append(dict(book=book, chapter=chapter, text=" ".join(buf)))
        buf.clear()

    for raw in body:
        line = raw.strip()
        if BOOK_RE.match(line):
            flush()
            title = line
            name, _, years = title.partition(": ")
            books.append(dict(id=len(books), title=name.title().replace("Epilogue", "Epilogue"),
                              heading=title, years=years.strip(), chapters=0))
            book, chapter = len(books) - 1, -1
        elif CHAPTER_RE.match(line):
            flush()
            chapter += 1
            books[book]["chapters"] = chapter + 1
        elif not line:
            flush()
        else:
            buf.append(line)
    flush()
    return books, paragraphs


def split_sentences(text: str):
    return [s.strip() for s in SENT_SPLIT.split(text) if s.strip()]


# ----------------------------------------------------------------------------- models
def train(sentences, seed=SEED, epochs=5):
    return Word2Vec(sentences=sentences, seed=seed, epochs=epochs, **PARAMS)


def normed(model):
    return model.wv.get_normed_vectors().astype("<f4")


def topk_all(M, k=10):
    """Top-k neighbor indices for every row of a normalized matrix (excluding itself)."""
    sims = M @ M.T
    np.fill_diagonal(sims, -np.inf)
    idx = np.argpartition(-sims, k, axis=1)[:, :k]
    return idx


def stability(model_fn, base_model):
    """Mean top-10 Jaccard across seed pairs for every word of base_model's vocabulary."""
    words = base_model.wv.index_to_key
    models = [base_model] + [model_fn(s) for s in STABILITY_SEEDS]
    neigh = []
    for m in models:
        order = [m.wv.key_to_index.get(w) for w in words]
        M = normed(m)
        top = topk_all(M)
        keys = m.wv.index_to_key
        neigh.append([set(keys[j] for j in top[i]) if i is not None else set() for i in order])
    score = np.zeros(len(words))
    pairs = list(combinations(range(len(models)), 2))
    for a, b in pairs:
        for i in range(len(words)):
            A, B = neigh[a][i], neigh[b][i]
            score[i] += len(A & B) / len(A | B) if A | B else 0
    return np.round(score / len(pairs), 3)


def export_model(name, model, display=None, stab=None, extra_meta=None):
    d = OUT / name
    d.mkdir(parents=True, exist_ok=True)
    wv = model.wv
    words = list(wv.index_to_key)
    counts = [int(wv.get_vecattr(w, "count")) for w in words]
    M = normed(model)
    (d / "vectors.f32.bin").write_bytes(M.tobytes())
    vocab = dict(words=words, counts=counts)
    if display:
        vocab["display"] = [display.get(w, w) for w in words]
    if stab is not None:
        vocab["stability"] = [float(x) for x in stab]
    (d / "vocab.json").write_text(json.dumps(vocab, ensure_ascii=False, separators=(",", ":")))
    meta = dict(name=name, n=len(words), dim=M.shape[1], dtype="float32-le", normalized=True,
                params=dict(PARAMS, seed=SEED, epochs=model.epochs),
                corpus_tokens=int(model.corpus_total_words), versions=dict(gensim=gensim.__version__, numpy=np.__version__))
    if extra_meta:
        meta.update(extra_meta)
    (d / "meta.json").write_text(json.dumps(meta, indent=1, ensure_ascii=False))
    return M


def parity_fixture(model, M):
    wv = model.wv
    words = ["war", "love", "prince", "emperor", "soldier"]
    out = dict(neighbors={}, pairs={}, counts={}, analogy={})
    for w in words:
        out["neighbors"][w] = [[k, round(float(s), 6)] for k, s in wv.most_similar(w, topn=10)]
        out["counts"][w] = int(wv.get_vecattr(w, "count"))
    for a, b in [("war", "peace"), ("war", "victory"), ("love", "friendship"), ("prince", "princess"), ("battle", "soldier")]:
        out["pairs"][f"{a}|{b}"] = round(float(wv.similarity(a, b)), 6)
    out["analogy"]["king-man+woman"] = [[k, round(float(s), 6)] for k, s in
                                        wv.most_similar(positive=["king", "woman"], negative=["man"], topn=5)]
    return out


# ----------------------------------------------------------------------------- shared data
def characters(paragraphs, books, sentence_lookup):
    cfg = yaml.safe_load(ALIASES.read_text(encoding="utf-8"))["characters"]
    patterns = []
    for c in cfg:
        for a in c["aliases"]:
            patterns.append((a, c["id"]))
    patterns.sort(key=lambda p: -len(p[0]))
    rx = re.compile(r"(?<![\w’'])(" + "|".join(re.escape(a) for a, _ in patterns) + r")(?![\w])")
    owner = {a: cid for a, cid in patterns}
    nb = len(books)
    mentions = {c["id"]: [0] * nb for c in cfg}
    edges = defaultdict(lambda: [0] * nb)
    essay = {b["id"] for b in books if b["title"] == "Second Epilogue"}  # a history essay, not scenes: excluded
    for p in paragraphs:
        if p["book"] in essay:
            continue
        found = {owner[m.group(1)] for m in rx.finditer(p["text"])}
        for m in rx.finditer(p["text"]):
            mentions[owner[m.group(1)]][p["book"]] += 1
        for a, b in combinations(sorted(found), 2):
            edges[(a, b)][p["book"]] += 1
    nodes = [dict(id=c["id"], label=c["label"], group=c.get("group", "other"), historical=bool(c.get("historical")),
                  aliases=c["aliases"], byBook=mentions[c["id"]], total=sum(mentions[c["id"]])) for c in cfg]
    nodes = [n for n in nodes if n["total"] > 0]
    keep = {n["id"] for n in nodes}
    edge_list = [dict(s=a, t=b, byBook=v, total=sum(v)) for (a, b), v in edges.items()
                 if a in keep and b in keep and sum(v) >= 3]
    edge_list.sort(key=lambda e: -e["total"])
    return dict(nodes=nodes, edges=edge_list,
                meta=dict(unit="paragraph", method="exact alias matching (pipeline/aliases.yaml), case-sensitive",
                          min_edge=3, books=[b["title"] for b in books], excluded="Second Epilogue (essay)"))


def emotion(sentences, books):
    from vaderSentiment.vaderSentiment import SentimentIntensityAnalyzer
    sia = SentimentIntensityAnalyzer()
    per = defaultdict(list)
    for s in sentences:
        per[(s["book"], s["chapter"])].append(sia.polarity_scores(s["text"])["compound"])
    keys = sorted(per)
    means = np.array([np.mean(per[k]) for k in keys])
    z = (means - means.mean()) / means.std()
    smooth = np.array([z[max(0, i - 2): i + 3].mean() for i in range(len(z))])
    chapters = [dict(i=i, book=b, chapter=c + 1, sentences=len(per[(b, c)]), mean=round(float(means[i]), 4),
                     z=round(float(z[i]), 3), smooth=round(float(smooth[i]), 3)) for i, (b, c) in enumerate(keys)]
    return dict(chapters=chapters, meta=dict(method="VADER compound score, mean per chapter, z-scored across chapters; "
                                                    "smoothed with a centered 5-chapter mean",
                                             lexicon="vaderSentiment (MIT license)", n=len(chapters)))


def schema_md():
    return """# Data contract v1 (generated by pipeline/build_assets.py; do not edit by hand)

All files are static and versioned under `/data/v1/`. A breaking change means a new `v2` folder.

## Per model: `classroom/`, `classroom-10ep/`, `cleaned/`
| File | Format |
|---|---|
| `vocab.json` | `{"words":[..], "counts":[..], "display"?:[..], "stability"?:[..]}`; index i = row i of the vectors |
| `vectors.f32.bin` | little-endian float32, row-major, n x dim, every row L2-normalized (cosine = dot product) |
| `meta.json` | name, n, dim, params (incl. seed, epochs), corpus_tokens, library versions |
| `parity.json` | classroom only: expected neighbors, pair scores, counts and king-man+woman from gensim |

`display` (cleaned only) maps accent-folded training tokens back to the book's spelling (natasha -> natásha).
`stability` = mean top-10 Jaccard overlap of the word's neighbors across seeds 42 and 1-5 (< 0.5 = unstable).

## Shared: `shared/`
| File | Format |
|---|---|
| `books.json` | `[{"id","title","heading","years","chapters","firstSentence"}]` |
| `sentences/NNN.json` | `{"start": first id, "rows": [[text, book, chapter], ...]}`, 500 sentences per file |
| `index/<two letters>.json` | `{"word": [sentence ids]}` for words starting with those two letters (`_` = other); accent-folded lowercase content words (stop words excluded), cleaned text |
| `characters.json` | `{"nodes":[{id,label,group,historical,aliases,byBook,total}], "edges":[{s,t,byBook,total}], "meta"}` |
| `emotion.json` | `{"chapters":[{i,book,chapter,sentences,mean,z,smooth}], "meta"}` |
"""


# ----------------------------------------------------------------------------- main
def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--skip-stability", action="store_true", help="faster build without the 5-seed stability scores")
    args = ap.parse_args()
    t0 = time.time()
    OUT.mkdir(parents=True, exist_ok=True)
    (OUT / "shared" / "sentences").mkdir(parents=True, exist_ok=True)

    # 1. Classroom model (notebook-exact) + 10-epoch lab model
    cls_sents, cls_total = classroom_sentences()
    log(f"classroom corpus: {len(cls_sents)} lines, {cls_total} tokens")
    cls = train(cls_sents)
    stab = None if args.skip_stability else stability(lambda s: train(cls_sents, seed=s), cls)
    M = export_model("classroom", cls, stab=stab, extra_meta=dict(corpus="raw pg2600.txt, one line = one sentence (notebook loader)",
                                                                  lines=len(cls_sents)))
    (OUT / "classroom" / "parity.json").write_text(json.dumps(parity_fixture(cls, M), indent=1, ensure_ascii=False))
    log(f"classroom: vocab {len(cls.wv)}, war~peace {cls.wv.similarity('war', 'peace'):.4f}")
    cls10 = train(cls_sents, epochs=10)
    export_model("classroom-10ep", cls10, extra_meta=dict(corpus="same as classroom", lines=len(cls_sents)))
    log(f"classroom-10ep: war~peace {cls10.wv.similarity('war', 'peace'):.4f}")

    # 2. Cleaned corpus: book text only, real sentences, accents folded
    books, paragraphs = book_structure()
    sentences = []
    for p in paragraphs:
        for s in split_sentences(p["text"]):
            sentences.append(dict(text=s, book=p["book"], chapter=p["chapter"]))
    for b in books:
        b["firstSentence"] = next(i for i, s in enumerate(sentences) if s["book"] == b["id"])
    log(f"cleaned corpus: {len(books)} books, {sum(b['chapters'] for b in books)} chapters, "
        f"{len(paragraphs)} paragraphs, {len(sentences)} sentences")

    toks_folded, display_votes = [], defaultdict(Counter)
    for s in sentences:
        folded = simple_preprocess(s["text"], deacc=True)
        accented = simple_preprocess(s["text"])
        toks_folded.append(folded)
        if len(folded) == len(accented):
            for f, a in zip(folded, accented):
                if f != a:
                    display_votes[f][a] += 1
    display = {f: c.most_common(1)[0][0] for f, c in display_votes.items()}
    train_sents = [t for t in toks_folded if len(t) > 1]
    cln = train(train_sents)
    cstab = None if args.skip_stability else stability(lambda s: train(train_sents, seed=s), cln)
    export_model("cleaned", cln, display=display, stab=cstab,
                 extra_meta=dict(corpus="book text only (no Gutenberg header/footer/TOC), sentence-split, accents folded",
                                 sentences=len(train_sents)))
    log(f"cleaned: vocab {len(cln.wv)}, war~peace {cln.wv.similarity('war', 'peace'):.4f}")

    # 3. Shared: sentences, index, books
    for old in (OUT / "shared" / "sentences").glob("*.json"):
        old.unlink()
    for n in range(0, len(sentences), CHUNK):
        rows = [[s["text"], s["book"], s["chapter"]] for s in sentences[n:n + CHUNK]]
        (OUT / "shared" / "sentences" / f"{n // CHUNK:03d}.json").write_text(
            json.dumps(dict(start=n, rows=rows), ensure_ascii=False, separators=(",", ":")))
    vocab = set(cln.wv.key_to_index)
    index = defaultdict(list)
    for i, t in enumerate(toks_folded):
        for w in set(t):
            if w in vocab and w not in STOPWORDS:
                index[w].append(i)
    # split the index by the first two letters so a lookup downloads only a few KB
    (OUT / "shared" / "index").mkdir(parents=True, exist_ok=True)
    for old in (OUT / "shared" / "index").glob("*.json"):
        old.unlink()
    by_letter = defaultdict(dict)
    for w, ids in sorted(index.items()):
        by_letter[w[:2] if re.fullmatch(r"[a-z]{2}", w[:2]) else "_"][w] = ids
    for letter, part in by_letter.items():
        (OUT / "shared" / "index" / f"{letter}.json").write_text(json.dumps(part, separators=(",", ":")))
    old_index = OUT / "shared" / "index.json"
    if old_index.exists():
        old_index.unlink()
    (OUT / "shared" / "books.json").write_text(json.dumps(books, indent=1, ensure_ascii=False))

    # 4. NLP enhancement: character network + emotion arc
    (OUT / "shared" / "characters.json").write_text(
        json.dumps(characters(paragraphs, books, sentences), ensure_ascii=False, separators=(",", ":")))
    (OUT / "shared" / "emotion.json").write_text(json.dumps(emotion(sentences, books), separators=(",", ":")))
    (OUT / "schema.md").write_text(schema_md())

    digest = hashlib.sha256((OUT / "classroom" / "vectors.f32.bin").read_bytes()).hexdigest()[:16]
    log(f"done in {time.time() - t0:.0f}s; classroom vectors sha256 {digest}")


if __name__ == "__main__":
    if "PYTHONHASHSEED" not in __import__("os").environ:
        sys.exit("Set PYTHONHASHSEED=0 for a deterministic build.")
    main()
