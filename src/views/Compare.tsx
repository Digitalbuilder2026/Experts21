import { useState } from "react";
import { PassageList, WordField, WordFlags } from "../components/common";
import type { ModelName } from "../lib/contract";
import type { VectorSpace } from "../lib/vectors";

const PAIRS: [string, string][] = [["war", "peace"], ["love", "friendship"], ["prince", "princess"], ["battle", "soldier"], ["napoleon", "kutuzov"]];

function verdict(s: number): string {
  if (s >= 0.8) return "Very close: these words keep almost the same company in the novel.";
  if (s >= 0.6) return "Close: they often share neighboring words.";
  if (s >= 0.4) return "Somewhat related contexts.";
  if (s >= 0.2) return "Mostly different contexts.";
  return "Very different contexts.";
}

/** Notebook STEP 7: measure one pair, with the evidence and an optional explanation from Claude. */
export function Compare({ space, model, pair, setPair }: { space: VectorSpace; model: ModelName; pair: [string, string]; setPair: (p: [string, string]) => void }) {
  const [a, b] = pair;
  const ia = space.lookup(a), ib = space.lookup(b);
  const [ids, setIds] = useState<number[]>([]);
  const score = ia !== undefined && ib !== undefined ? space.similarity(ia, ib) : undefined;
  return (
    <section aria-labelledby="compare-title">
      <h2 id="compare-title">Compare two words</h2>
      <div className="row">
        <WordField label="First word" value={a} onChange={(w) => setPair([w, b])} space={space} />
        <WordField label="Second word" value={b} onChange={(w) => setPair([a, w])} space={space} />
      </div>
      <p className="starters">Pairs from the notebook:{" "}
        {PAIRS.map(([x, y], n) => (
          <span key={x + y}>{n > 0 && ", "}<button type="button" className="link" onClick={() => setPair([x, y])}>{x} and {y}</button></span>
        ))}.
      </p>
      {score !== undefined && ia !== undefined && ib !== undefined && (
        <>
          <div className="gauge" role="group" aria-label="Cosine similarity">
            <p className="gauge-number">{score.toFixed(4)}</p>
            <div className="gauge-scale" aria-hidden="true">
              <span className="gauge-marker" style={{ left: `${((score + 1) / 2) * 100}%` }} />
            </div>
            <div className="gauge-labels" aria-hidden="true"><span>−1 opposite</span><span>0</span><span>1 same direction</span></div>
            <p>{verdict(score)} Similar context is not the same as similar meaning: <em>war</em> and <em>peace</em> are opposites, yet the novel discusses them side by side.</p>
          </div>
          <div className="split">
            <div><h3>{space.display(ia)}</h3><WordFlags space={space} index={ia} /></div>
            <div><h3>{space.display(ib)}</h3><WordFlags space={space} index={ib} /></div>
          </div>
          <h3>Why? Sentences that contain both</h3>
          <PassageList words={[space.word(ia), space.word(ib)]} max={5} onIds={setIds} />
          <Explain model={model} a={space.word(ia)} b={space.word(ib)} passages={ids} key={`${model}|${ia}|${ib}`} />
        </>
      )}
    </section>
  );
}

type ExplainState = { status: "idle" } | { status: "loading" } | { status: "done"; text: string; claudeModel: string } | { status: "error"; message: string };

function Explain({ model, a, b, passages }: { model: ModelName; a: string; b: string; passages: number[] }) {
  const [state, setState] = useState<ExplainState>({ status: "idle" });
  async function run() {
    setState({ status: "loading" });
    try {
      const r = await fetch("/api/explain", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ model, a, b, passages }),
      });
      const data = await r.json().catch(() => ({}));
      if (!r.ok) {
        const fallback = r.status === 404 ? "Explanations run on the Netlify deployment; they aren’t available in this local preview." : `The explanation failed (HTTP ${r.status}).`;
        setState({ status: "error", message: data.error ?? fallback });
        return;
      }
      setState({ status: "done", text: data.text, claudeModel: data.claudeModel });
    } catch {
      setState({ status: "error", message: "Couldn’t reach the explanation service. Check your connection and try again." });
    }
  }
  return (
    <div className="explain" aria-live="polite">
      <h3>Ask Claude to explain this score</h3>
      <p className="hint">Sends the two words and up to five of the sentences above to Claude, through this site’s server. The site’s API key never reaches your browser.</p>
      <button type="button" className="primary" onClick={run} disabled={state.status === "loading"}>
        {state.status === "loading" ? "Explaining…" : state.status === "done" ? "Explain again" : "Explain this score"}
      </button>
      {state.status === "done" && (
        <div className="explain-result">
          {state.text.split(/\n{2,}/).map((p, i) => <p key={i}>{p}</p>)}
          <p className="hint">Written by Claude ({state.claudeModel}). It can be wrong; check it against the passages.</p>
        </div>
      )}
      {state.status === "error" && <p className="status error" role="alert">{state.message}</p>}
    </div>
  );
}
