"""Word2Vec ablation: why do analogies fail on a small corpus? (2026-11-28)

Loads War and Peace exactly like the notebook's Classroom loader, trains a grid
(architecture x vector_size x epochs), and measures parity, analogy accuracy,
5-vs-10-epoch neighbor stability, pair similarities and training time.

Reproduce (from repo root):
  PYTHONHASHSEED=0 python pipeline/experiments/ablation.py
Seeds: PYTHONHASHSEED=0 python pipeline/experiments/ablation.py --seeds 1 2 3 4 5
Options: --only-parity (one run), --sizes 50 100 300, --epochs 5 10.
"""
import argparse, csv, itertools, json, os, sys, time
from pathlib import Path

import gensim, numpy, scipy
from gensim.models import Word2Vec
from gensim.utils import simple_preprocess

ROOT = Path(__file__).resolve().parents[2]
CORPUS = ROOT / "data" / "raw" / "pg2600.txt"
OUT = ROOT / "pipeline" / "experiments" / "results"
STAMP = "2026-11-28-ablation"
TOKEN_CAP = 2_000_000

FIXED = dict(window=5, min_count=5, negative=5, workers=1, seed=42)
STAB_WORDS = ["war", "peace", "love", "prince", "emperor", "soldier", "moscow", "napoleon"]
SIM_PAIRS = [("war", "peace"), ("war", "victory"), ("love", "friendship"),
             ("prince", "princess"), ("battle", "soldier")]
# (male/first term, female/second term) pairs the novel actually uses
ANALOGY_PAIRS = [("prince", "princess"), ("count", "countess"), ("husband", "wife"),
                 ("father", "mother"), ("son", "daughter"), ("brother", "sister"),
                 ("he", "she"), ("his", "her"), ("man", "woman"), ("king", "queen"),
                 ("uncle", "aunt"), ("boy", "girl")]
PARITY = dict(vocab=6581, war_peace=0.7959, war_top="victory", war_victory=0.8809)


def load_sentences():
    """Notebook Classroom loader: simple_preprocess per physical line, keep >1 token, 2M cap."""
    sents, total = [], 0
    with open(CORPUS, encoding="utf-8") as f:
        for line in f:
            toks = simple_preprocess(line)
            if len(toks) > 1:
                sents.append(toks)
                total += len(toks)
                if total >= TOKEN_CAP:
                    break
    return sents, total


def build_questions(wv):
    qs, skipped = [], []
    for (a, b), (c, d) in itertools.permutations(ANALOGY_PAIRS, 2):
        words = [a, b, c, d]
        miss = [w for w in words if w not in wv.key_to_index]
        q = f"{a}:{b} :: {c}:?  (expect {d})"
        (skipped if miss else qs).append((a, b, c, d) if not miss else (q, miss))
    return qs, skipped


FUNCTION_PAIRS = {("he", "she"), ("his", "her")}


def wilson(k, n, z=1.96):
    if not n:
        return None
    p = k / n
    d = 1 + z * z / n
    c = p + z * z / (2 * n)
    h = z * ((p * (1 - p) / n + z * z / (4 * n * n)) ** 0.5)
    return [round((c - h) / d, 3), round((c + h) / d, 3)]


def nn_excluding(wv, word, exclude, topn=5):
    """Baseline: nearest neighbors of one word, skipping the question's input words."""
    res = [w for w, _ in wv.most_similar(word, topn=topn + len(exclude))]
    return [w for w in res if w not in exclude][:topn]


def analogy_eval(wv):
    """a:b :: c:d  ->  most_similar(positive=[b, c], negative=[a]) (3CosAdd), exact-match.
    Also reports two no-arithmetic baselines: nearest neighbor of c, and of b (inputs excluded)."""
    qs, skipped = build_questions(wv)
    rows = []
    for a, b, c, d in qs:
        res = [w for w, _ in wv.most_similar(positive=[b, c], negative=[a], topn=5)]
        bc = nn_excluding(wv, c, {a, b}); bb = nn_excluding(wv, b, {a, c})
        rows.append(dict(question=f"{a} - {b} + {c} -> ?", a=a, b=b, c=c, expected=d, top5=res,
                         hit1=res[0] == d, hit5=d in res, base_c_hit1=bc[0] == d, base_c_hit5=d in bc,
                         base_b_hit1=bb[0] == d, base_b_hit5=d in bb,
                         lexical=not ({(a, b), (c, d)} & FUNCTION_PAIRS)))

    def agg(rs):
        n = len(rs)
        o = dict(n=n)
        for key in ("hit1", "hit5", "base_c_hit1", "base_c_hit5", "base_b_hit1", "base_b_hit5"):
            k = sum(r[key] for r in rs)
            o[key.replace("hit", "top")] = round(k / n, 4) if n else None
            o[key + "_count"] = k
        o["top1_ci95"] = wilson(sum(r["hit1"] for r in rs), n)
        return o

    allq, lex = agg(rows), agg([r for r in rows if r["lexical"]])
    kmw = None
    if all(w in wv.key_to_index for w in ("king", "man", "woman", "queen")):
        full = wv.most_similar(positive=["king", "woman"], negative=["man"], topn=len(wv))
        ranked = [w for w, _ in full]
        kmw = dict(top5=ranked[:5], hit1=ranked[0] == "queen", hit5="queen" in ranked[:5],
                   queen_rank=ranked.index("queen") + 1, vocab=len(wv),
                   counts={w: int(wv.get_vecattr(w, "count")) for w in ("king", "man", "woman", "queen")})
    return dict(n=allq["n"], n_skipped=len(skipped),
                skipped=[s[0] + " missing " + ",".join(s[1]) for s in skipped],
                top1=allq["top1"], top5=allq["top5"], all=allq, lexical_only=lex,
                king_man_woman=kmw, questions=rows)


def neighbors(wv, w, k=10):
    return [x for x, _ in wv.most_similar(w, topn=k)] if w in wv.key_to_index else None


def train(sents, sg, size, epochs):
    t = time.perf_counter()
    m = Word2Vec(sents, vector_size=size, sg=sg, epochs=epochs, **FIXED)
    return m, time.perf_counter() - t


def seeds_mode(sents, total, seeds, settings=((1, 100, 5), (1, 100, 10))):
    """Seed variation: retrain each setting with seed 42 (reference) plus `seeds`; report spread and
    pairwise top-10 neighbor Jaccard/overlap across all seeds in the set."""
    import statistics as st
    all_seeds = [42] + [x for x in seeds if x != 42]
    out = dict(seeds=all_seeds, settings=[])
    for sg, size, ep in settings:
        runs = []
        for sd in all_seeds:
            t = time.perf_counter()
            m = Word2Vec(sents, vector_size=size, sg=sg, epochs=ep, **{**FIXED, "seed": sd})
            secs = time.perf_counter() - t
            wv = m.wv
            sims = {f"{x}~{y}": float(wv.similarity(x, y)) for x, y in SIM_PAIRS}
            ana = analogy_eval(wv)
            k = ana["king_man_woman"]
            runs.append(dict(seed=sd, vocab=len(wv), train_seconds=round(secs, 2), sims=sims,
                             analogy_top1=ana["top1"], analogy_top5=ana["top5"],
                             lexical_top1=ana["lexical_only"]["top1"],
                             base_c_top1=ana["all"]["base_c_top1"], base_c_top5=ana["all"]["base_c_top5"],
                             queen_rank=k["queen_rank"], kmw_top5=k["top5"],
                             neighbors={w: neighbors(wv, w) for w in STAB_WORDS},
                             war_top1=wv.most_similar("war", topn=1)[0][0]))
            print(f"seed {sd} sg={sg} {size}d {ep}ep: war~peace={sims['war~peace']:.4f} "
                  f"top1={ana['top1']:.3f} queen_rank={k['queen_rank']}", flush=True)

        def stat(vals):
            return dict(mean=round(st.mean(vals), 4), sd=round(st.stdev(vals), 4),
                        min=round(min(vals), 4), max=round(max(vals), 4), values=[round(v, 4) for v in vals])
        metrics = {f"sim_{k}": stat([r["sims"][k] for r in runs]) for k in runs[0]["sims"]}
        for key in ("analogy_top1", "analogy_top5", "lexical_top1", "base_c_top1", "base_c_top5", "queen_rank"):
            metrics[key] = stat([r[key] for r in runs])
        metrics["train_seconds"] = stat([r["train_seconds"] for r in runs])
        stab = {}
        for w in STAB_WORDS:
            jac, ov = [], []
            for r1, r2 in itertools.combinations(runs, 2):
                a_, b_ = set(r1["neighbors"][w]), set(r2["neighbors"][w])
                jac.append(len(a_ & b_) / len(a_ | b_)); ov.append(len(a_ & b_))
            stab[w] = dict(mean_jaccard=round(st.mean(jac), 3), min_jaccard=round(min(jac), 3),
                           max_jaccard=round(max(jac), 3), mean_overlap_of_10=round(st.mean(ov), 2),
                           unstable=st.mean(jac) < 0.5, pairs=len(jac))
        out["settings"].append(dict(arch="skipgram" if sg else "cbow", vector_size=size, epochs=ep, metrics=metrics,
                                    stability=stab, war_top1_by_seed=[r["war_top1"] for r in runs],
                                    kmw_top1_by_seed=[r["kmw_top5"][0] for r in runs],
                                    kmw_queen_in_top5=sum("queen" in r["kmw_top5"] for r in runs), runs=runs))
    OUT.mkdir(parents=True, exist_ok=True)
    meta = dict(date="2026-11-28", gensim=gensim.__version__, numpy=numpy.__version__, scipy=scipy.__version__,
                python=sys.version.split()[0], pythonhashseed=os.environ.get("PYTHONHASHSEED"),
                fixed_params={k: v for k, v in FIXED.items() if k != "seed"}, lines=len(sents), tokens=total,
                note="seed 42 is the notebook reference; Jaccard is over all pairs of seeds; SD is sample SD (n-1)")
    out["meta"] = meta
    (OUT / "2026-11-28-seeds.json").write_text(json.dumps(out, indent=1, ensure_ascii=False), encoding="utf-8")
    with open(OUT / "2026-11-28-seeds.csv", "w", newline="", encoding="utf-8") as f:
        w = csv.writer(f)
        w.writerow(["arch", "vector_size", "epochs", "seed", "vocab", "train_seconds"] +
                   [f"sim_{x}~{y}" for x, y in SIM_PAIRS] +
                   ["war_top1", "analogy_top1", "analogy_top5", "lexical_top1", "base_c_top1", "base_c_top5",
                    "queen_rank", "kmw_top1"])
        for stg in out["settings"]:
            for r in stg["runs"]:
                w.writerow([stg["arch"], stg["vector_size"], stg["epochs"], r["seed"], r["vocab"], r["train_seconds"]] +
                           [round(r["sims"][f"{x}~{y}"], 4) for x, y in SIM_PAIRS] +
                           [r["war_top1"], round(r["analogy_top1"], 4), round(r["analogy_top5"], 4),
                            round(r["lexical_top1"], 4), round(r["base_c_top1"], 4), round(r["base_c_top5"], 4),
                            r["queen_rank"], r["kmw_top5"][0]])
    print("wrote seeds results")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--seeds", type=int, nargs="+", default=None,
                    help="seed-variation mode for sg=1/100d at 5 and 10 epochs (seed 42 is always included)")
    ap.add_argument("--sizes", type=int, nargs="+", default=[50, 100, 300])
    ap.add_argument("--epochs", type=int, nargs="+", default=[5, 10])
    ap.add_argument("--sgs", type=int, nargs="+", default=[0, 1])
    ap.add_argument("--only-parity", action="store_true")
    a = ap.parse_args()
    if os.environ.get("PYTHONHASHSEED") != "0":
        print("WARNING: PYTHONHASHSEED != 0; results may not be reproducible", file=sys.stderr)

    sents, total = load_sentences()
    print(f"corpus: {len(sents)} lines, {total} tokens (notebook: 50,797 / 553,334)")
    if a.seeds:
        return seeds_mode(sents, total, a.seeds)
    grid = [(1, 100, 5)] if a.only_parity else list(itertools.product(a.sgs, a.sizes, a.epochs))
    runs, models_nb = [], {}
    for sg, size, ep in grid:
        m, secs = train(sents, sg, size, ep)
        wv = m.wv
        sims = {f"{x}~{y}": (round(float(wv.similarity(x, y)), 4) if x in wv.key_to_index and y in wv.key_to_index else None)
                for x, y in SIM_PAIRS}
        ana = analogy_eval(wv)
        nb = {w: neighbors(wv, w) for w in STAB_WORDS}
        runs.append(dict(arch="skipgram" if sg else "cbow", sg=sg, vector_size=size, epochs=ep,
                         train_seconds=round(secs, 2), vocab=len(wv), sims=sims, analogy=ana, neighbors=nb,
                         war_top5=[(w, round(float(s), 4)) for w, s in wv.most_similar("war", topn=5)]))
        print(f"sg={sg} {size}d {ep}ep: {secs:.1f}s vocab={len(wv)} war~peace={sims['war~peace']} "
              f"analogy top1={ana['top1']:.3f} top5={ana['top5']:.3f} kmw={ana['king_man_woman'] and ana['king_man_woman']['top5']}",
              flush=True)

    # stability: 5ep vs 10ep within each arch/size
    by = {(r["sg"], r["vector_size"], r["epochs"]): r for r in runs}
    stab = []
    for sg, size in itertools.product(a.sgs, a.sizes):
        r5, r10 = by.get((sg, size, 5)), by.get((sg, size, 10))
        if not (r5 and r10):
            continue
        per = {w: len(set(r5["neighbors"][w]) & set(r10["neighbors"][w])) for w in STAB_WORDS
               if r5["neighbors"][w] and r10["neighbors"][w]}
        stab.append(dict(sg=sg, vector_size=size, per_word_overlap_of_10=per,
                         mean_overlap_of_10=round(sum(per.values()) / len(per), 2)))
    for r in runs:
        s = next((x for x in stab if x["sg"] == r["sg"] and x["vector_size"] == r["vector_size"]), None)
        r["stab_mean_overlap10_5v10"] = s["mean_overlap_of_10"] if s and r["epochs"] == 10 else ""

    # parity
    p = by.get((1, 100, 5))
    parity = None
    if p:
        wp = p["sims"]["war~peace"]
        wv_ = dict(p["war_top5"])
        parity = dict(vocab=dict(got=p["vocab"], expected=PARITY["vocab"], delta=p["vocab"] - PARITY["vocab"]),
                      lines=dict(got=len(sents), expected=50797), tokens=dict(got=total, expected=553334),
                      war_peace=dict(got=wp, expected=PARITY["war_peace"], delta=round(wp - PARITY["war_peace"], 4)),
                      war_victory=dict(got=wv_.get("victory"), expected=PARITY["war_victory"],
                                       delta=round(wv_["victory"] - PARITY["war_victory"], 4) if "victory" in wv_ else None),
                      war_top_neighbor=dict(got=p["war_top5"][0][0], expected=PARITY["war_top"]),
                      war_top5=p["war_top5"])
        parity["pass"] = (parity["vocab"]["delta"] == 0 and abs(parity["war_peace"]["delta"]) <= 0.01
                          and parity["war_top_neighbor"]["got"] == "victory")
        print("PARITY:", json.dumps(parity))

    if a.only_parity:
        return
    OUT.mkdir(parents=True, exist_ok=True)
    meta = dict(date="2026-11-28", gensim=gensim.__version__, numpy=numpy.__version__, scipy=scipy.__version__,
                python=sys.version.split()[0], pythonhashseed=os.environ.get("PYTHONHASHSEED"),
                fixed_params=FIXED, corpus=str(CORPUS.relative_to(ROOT)), lines=len(sents), tokens=total,
                analogy_pairs=ANALOGY_PAIRS, stability_words=STAB_WORDS, sim_pairs=SIM_PAIRS)
    (OUT / f"{STAMP}.json").write_text(json.dumps(dict(meta=meta, parity=parity, stability=stab, runs=runs),
                                                  indent=1, ensure_ascii=False), encoding="utf-8")
    cols = ["arch", "vector_size", "epochs", "train_seconds", "vocab"] + \
           [f"sim_{x}~{y}" for x, y in SIM_PAIRS] + \
           ["war_top1", "analogy_n", "analogy_skipped", "analogy_top1", "analogy_top5", "analogy_top1_ci95", "lex_n", "lex_top1", "lex_top5",
            "base_c_top1", "base_c_top5", "base_b_top1", "king_man_woman_top1", "queen_rank",
            "king_man_woman_top5_list", "stab_mean_overlap10_5v10"]
    with open(OUT / f"{STAMP}.csv", "w", newline="", encoding="utf-8") as f:
        w = csv.writer(f); w.writerow(cols)
        for r in runs:
            an = r["analogy"]; k = an["king_man_woman"]
            w.writerow([r["arch"], r["vector_size"], r["epochs"], r["train_seconds"], r["vocab"]] +
                       [r["sims"][f"{x}~{y}"] for x, y in SIM_PAIRS] +
                       [r["war_top5"][0][0], an["n"], an["n_skipped"], an["top1"], an["top5"],
                        "%s-%s" % tuple(an["all"]["top1_ci95"]), an["lexical_only"]["n"], an["lexical_only"]["top1"],
                        an["lexical_only"]["top5"], an["all"]["base_c_top1"], an["all"]["base_c_top5"],
                        an["all"]["base_b_top1"], k["hit1"] if k else "", k["queen_rank"] if k else "", " ".join(k["top5"]) if k else "", r["stab_mean_overlap10_5v10"]])
    print("wrote", OUT / f"{STAMP}.csv")


if __name__ == "__main__":
    main()
