"""Checks on the generated data in public/data/v1 (no gensim needed: reads the JSON/binary files).

Run: pytest pipeline/tests
"""
import json
from pathlib import Path

import numpy as np

DATA = Path(__file__).resolve().parents[2] / "public" / "data" / "v1"


def load(model):
    vocab = json.loads((DATA / model / "vocab.json").read_text(encoding="utf-8"))
    meta = json.loads((DATA / model / "meta.json").read_text(encoding="utf-8"))
    M = np.fromfile(DATA / model / "vectors.f32.bin", dtype="<f4").reshape(meta["n"], meta["dim"])
    return vocab, meta, M


def test_classroom_matches_notebook():
    vocab, meta, M = load("classroom")
    words = vocab["words"]
    assert meta["n"] == len(words) == 6581
    assert meta["params"]["sg"] == 1 and meta["params"]["vector_size"] == 100 and meta["params"]["seed"] == 42
    i, j = words.index("war"), words.index("peace")
    assert abs(float(M[i] @ M[j]) - 0.7959) < 5e-5
    assert words[:10] == ["the", "and", "to", "of", "he", "in", "that", "his", "was", "with"]


def test_rows_are_unit_vectors():
    for model in ("classroom", "classroom-10ep", "cleaned"):
        _, _, M = load(model)
        assert np.allclose(np.linalg.norm(M, axis=1), 1.0, atol=1e-4), model


def test_parity_fixture_agrees_with_vectors():
    vocab, _, M = load("classroom")
    words = vocab["words"]
    parity = json.loads((DATA / "classroom" / "parity.json").read_text(encoding="utf-8"))
    for pair, score in parity["pairs"].items():
        a, b = pair.split("|")
        assert abs(float(M[words.index(a)] @ M[words.index(b)]) - score) < 1e-5


def test_cleaned_corpus_has_no_boilerplate_and_folds_accents():
    vocab, _, _ = load("cleaned")
    assert "gutenberg" not in vocab["words"] and "ebook" not in vocab["words"]
    assert "natasha" in vocab["words"] and "natásha" not in vocab["words"]
    assert vocab["display"][vocab["words"].index("natasha")] == "natásha"


def test_book_structure():
    books = json.loads((DATA / "shared" / "books.json").read_text(encoding="utf-8"))
    assert len(books) == 17
    assert sum(b["chapters"] for b in books) == 365
    assert books[0]["title"] == "Book One" and books[-1]["title"] == "Second Epilogue"


def test_passages_contain_no_gutenberg_license_text():
    for f in (DATA / "shared" / "sentences").glob("*.json"):
        text = f.read_text(encoding="utf-8").lower()
        assert "project gutenberg" not in text and "gutenberg.org" not in text, f.name


def test_index_points_at_sentences_with_the_word():
    part = json.loads((DATA / "shared" / "index" / "pe.json").read_text(encoding="utf-8"))
    sid = part["peace"][0]
    chunk = json.loads((DATA / "shared" / "sentences" / f"{sid // 500:03d}.json").read_text(encoding="utf-8"))
    assert "peace" in chunk["rows"][sid - chunk["start"]][0].lower()


def test_character_network_and_emotion_arc():
    chars = json.loads((DATA / "shared" / "characters.json").read_text(encoding="utf-8"))
    ids = {n["id"] for n in chars["nodes"]}
    assert {"pierre", "natasha", "andrew", "napoleon", "kutuzov"} <= ids
    top = max(chars["nodes"], key=lambda n: n["total"])
    assert top["id"] == "pierre"
    assert all(e["s"] in ids and e["t"] in ids for e in chars["edges"])
    emo = json.loads((DATA / "shared" / "emotion.json").read_text(encoding="utf-8"))
    assert len(emo["chapters"]) == 365
    z = np.array([c["z"] for c in emo["chapters"]])
    assert abs(z.mean()) < 1e-2 and abs(z.std() - 1) < 1e-2
