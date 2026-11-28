import { useMemo } from "react";
import { ErrorNote, PassageList, ScoreBar, WordField, WordFlags } from "../components/common";
import type { Async } from "../hooks";
import type { VectorSpace } from "../lib/vectors";

const STARTERS = ["love", "war", "prince", "moscow", "honor", "snow"];

/**
 * Notebook STEP 6 (who lives near?) and STEP 10 (play detective).
 * The word and Tolstoy's sentences render right away; neighbors fill in once the 2.6 MB model arrives,
 * into space reserved for them so nothing jumps.
 */
export function Neighbors({ model, word, setWord }: { model: Async<VectorSpace | null>; word: string; setWord: (w: string) => void }) {
  const space = model.status === "ready" ? model.value : null;
  const i = space?.lookup(word);
  const neighbors = useMemo(() => (space && i !== undefined ? space.neighbors(i, 10) : []), [space, i]);
  const missing = space !== null && i === undefined;
  const shown = space && i !== undefined ? space.word(i) : word;
  return (
    <section aria-labelledby="neighbors-title">
      <h2 id="neighbors-title" className="visually-hidden">Neighbors</h2>
      <WordField label="Look up a word" value={word} onChange={setWord} space={space} big id="main-word" />
      <p className="starters">
        Or start with{" "}
        {STARTERS.map((w, n) => (
          <span key={w}>{n > 0 && ", "}<button type="button" className="link" onClick={() => setWord(w)}>{w}</button></span>
        ))}.
      </p>
      {model.status === "error" && <ErrorNote message={model.error} />}
      {!missing && (
        <div className="split">
          <article className="word-card">
            <p className="headword" lang="en">{space && i !== undefined ? space.display(i) : word}</p>
            <div className="flags-slot">
              {space && i !== undefined ? <WordFlags space={space} index={i} /> : <p className="hint">Loading the word model (about 2.6 MB)…</p>}
            </div>
            <h3>Where Tolstoy uses it</h3>
            <PassageList words={[shown]} max={3} />
          </article>
          <div>
            <h3 id="nn-title">Ten nearest neighbors</h3>
            <p className="hint">Words whose “address” in the model points the same way. 1.00 would be the same direction; scores above about 0.8 are close neighbors here.</p>
            <ol className="neighbors" aria-labelledby="nn-title" aria-live="polite" aria-busy={!space}>
              {space
                ? neighbors.map((n) => (
                  <li key={n.index}>
                    <button type="button" className="neighbor" onClick={() => setWord(n.word)}>
                      <span className="neighbor-word">{space.display(n.index)}</span>
                      <ScoreBar score={n.score} label={`${space.display(n.index)}, similarity ${n.score.toFixed(2)}`} />
                    </button>
                  </li>
                ))
                : Array.from({ length: 10 }, (_, k) => <li key={k}><span className="neighbor static placeholder" aria-hidden="true"><span className="neighbor-word">&nbsp;</span><span /></span></li>)}
            </ol>
          </div>
        </div>
      )}
    </section>
  );
}
