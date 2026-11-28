import { useMemo } from "react";
import { ScoreBar, WordField } from "../components/common";
import type { VectorSpace } from "../lib/vectors";

const PRESETS: { a: string; b: string; c: string; expect: string }[] = [
  { a: "man", b: "king", c: "woman", expect: "queen" },
  { a: "prince", b: "princess", c: "count", expect: "countess" },
  { a: "he", b: "his", c: "she", expect: "her" },
  { a: "father", b: "son", c: "mother", expect: "daughter" },
];

/** Notebook STEP 8: the analogy probe B − A + C, presented as an experiment, not a working feature. */
export function Analogy({ space, abc, setAbc }: { space: VectorSpace; abc: [string, string, string]; setAbc: (v: [string, string, string]) => void }) {
  const [a, b, c] = abc;
  const ia = space.lookup(a), ib = space.lookup(b), ic = space.lookup(c);
  const ready = ia !== undefined && ib !== undefined && ic !== undefined;
  const results = useMemo(() => (ready ? space.analogy(ia, ib, ic, 5) : []), [space, ia, ib, ic, ready]);
  const baseline = useMemo(() => (ready ? space.neighbors(ic, 1)[0] : undefined), [space, ic, ready]);
  const preset = PRESETS.find((p) => p.a === a && p.b === b && p.c === c);
  const expectIdx = preset ? space.lookup(preset.expect) : undefined;
  const rank = ready && expectIdx !== undefined ? space.analogyRank(ia, ib, ic, expectIdx) : undefined;
  return (
    <section aria-labelledby="analogy-title">
      <h2 id="analogy-title">Analogy experiment</h2>
      <p className="lede">Start at <strong>B</strong>, step away from <strong>A</strong>, step toward <strong>C</strong>, and see which words are closest to where you land. In large news corpora, king − man + woman lands on queen. In one novel it usually doesn’t, and seeing why is the lesson.</p>
      <div className="row">
        <WordField label="B (start at)" value={b} onChange={(w) => setAbc([a, w, c])} space={space} />
        <WordField label="A (step away from)" value={a} onChange={(w) => setAbc([w, b, c])} space={space} />
        <WordField label="C (step toward)" value={c} onChange={(w) => setAbc([a, b, w])} space={space} />
      </div>
      <p className="starters">Try{" "}
        {PRESETS.map((p, n) => (
          <span key={p.expect}>{n > 0 && ", "}<button type="button" className="link" onClick={() => setAbc([p.a, p.b, p.c])}>{p.b} − {p.a} + {p.c}</button></span>
        ))}.
      </p>
      {ready && (
        <div className="split">
          <div>
            <h3>{space.display(ib)} − {space.display(ia)} + {space.display(ic)} ≈</h3>
            <ol className="neighbors" aria-live="polite">
              {results.map((r) => (
                <li key={r.index}><span className="neighbor static"><span className="neighbor-word">{space.display(r.index)}</span><ScoreBar score={r.score} /></span></li>
              ))}
            </ol>
          </div>
          <aside className="note">
            <h3>Reading the result</h3>
            {preset && expectIdx !== undefined && (
              <p>The textbook answer, <strong>{preset.expect}</strong>, ranks <strong>{rank ?? "n/a"}</strong> of {space.n.toLocaleString()} and appears {space.count(expectIdx)} times in the training text.</p>
            )}
            {baseline && <p>Shortcut check: the single nearest neighbor of <em>{space.display(ic)}</em> alone is <strong>{space.display(baseline.index)}</strong>. If that would have “answered” the analogy too, the arithmetic isn’t doing the work.</p>}
            <p>Our experiment (docs/experiments) found exact-match hits of about 20–35% on 132 gender-pair questions, mostly for frequent words such as <em>she</em> and <em>her</em>. The original Word2Vec paper trained on 24 million to 6 billion words; this book has about 0.55 million (Mikolov et al., 2013).</p>
          </aside>
        </div>
      )}
    </section>
  );
}
