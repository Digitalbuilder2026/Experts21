import { useMemo } from "react";
import { WordField } from "../components/common";
import type { VectorSpace } from "../lib/vectors";

const PAIRS: [string, string][] = [["war", "peace"], ["war", "victory"], ["love", "friendship"], ["prince", "princess"], ["battle", "soldier"]];

/** Notebook STEP 11, question 4: the same model trained for 5 vs 10 epochs. */
export function EpochLab({ five, ten, word, setWord }: { five: VectorSpace; ten: VectorSpace; word: string; setWord: (w: string) => void }) {
  const i5 = five.lookup(word), i10 = ten.lookup(word);
  const n5 = useMemo(() => (i5 === undefined ? [] : five.neighbors(i5, 8)), [five, i5]);
  const n10 = useMemo(() => (i10 === undefined ? [] : ten.neighbors(i10, 8)), [ten, i10]);
  const shared = new Set(n5.map((n) => n.word).filter((w) => n10.some((m) => m.word === w)));
  return (
    <section aria-labelledby="lab-title">
      <h2 id="lab-title">Epoch lab: 5 vs 10 training passes</h2>
      <p className="lede">Same text, same settings, same seed; only the number of passes over the book changes. More training doesn’t mean higher scores: every pair from the notebook drops, and neighbors reshuffle.</p>
      <div className="table-wrap">
        <table className="lab-table">
          <caption>Cosine similarity of the notebook’s pairs</caption>
          <thead><tr><th scope="col">Pair</th><th scope="col">5 epochs</th><th scope="col">10 epochs</th><th scope="col">Change</th></tr></thead>
          <tbody>
            {PAIRS.map(([a, b]) => {
              const s5 = five.similarity(five.lookup(a)!, five.lookup(b)!);
              const s10 = ten.similarity(ten.lookup(a)!, ten.lookup(b)!);
              return (
                <tr key={a + b}>
                  <th scope="row">{a} / {b}</th><td>{s5.toFixed(4)}</td><td>{s10.toFixed(4)}</td>
                  <td>{s10 - s5 >= 0 ? "+" : "−"}{Math.abs(s10 - s5).toFixed(4)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <WordField label="Compare the neighbors of" value={word} onChange={setWord} space={five} />
      {i5 !== undefined && i10 !== undefined && (
        <>
          <div className="split">
            {[["5 epochs (Classroom model)", n5], ["10 epochs", n10]].map(([title, list]) => (
              <div key={title as string}>
                <h3>{title as string}</h3>
                <ol className="plain-list">
                  {(list as typeof n5).map((n) => (
                    <li key={n.word}>{n.word} <span className="num">{n.score.toFixed(3)}</span>{shared.has(n.word) && <span className="tag">in both</span>}</li>
                  ))}
                </ol>
              </div>
            ))}
          </div>
          <p className="hint">{shared.size} of 8 neighbors appear in both lists. A fixed seed was used for both runs; our 5-seed experiment shows that random seeds alone move these lists a lot, too.</p>
        </>
      )}
    </section>
  );
}
