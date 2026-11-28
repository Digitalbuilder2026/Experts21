import { useEffect, useId, useState, type ReactNode } from "react";
import type { Async } from "../hooks";
import { LOW_COUNT, UNSTABLE } from "../lib/contract";
import { intersect, loadBooks, loadPassages, loadWordIndex, passagesReady, spread, type Passage } from "../lib/data";
import { fold } from "../lib/text";
import type { VectorSpace } from "../lib/vectors";
import { useAsync } from "../hooks";

export function Loading({ what }: { what: string }) {
  return <p className="status" role="status">Loading {what}…</p>;
}

export function ErrorNote({ message }: { message: string }) {
  return <p className="status error" role="alert">{message} Reload the page to try again.</p>;
}

export function Ready<T>({ state, what, children }: { state: Async<T>; what: string; children: (v: T) => ReactNode }) {
  if (state.status === "loading") return <Loading what={what} />;
  if (state.status === "error") return <ErrorNote message={state.error} />;
  return <>{children(state.value)}</>;
}

/** Text input for one vocabulary word, with "did you mean" suggestions when it's missing. */
export function WordField({ label, value, onChange, space, big = false, id }: {
  label: string; value: string; onChange: (w: string) => void; space: VectorSpace | null; big?: boolean; id?: string;
}) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const [draft, setDraft] = useState(value);
  useEffect(() => setDraft(value), [value]);
  const found = space ? space.lookup(draft) !== undefined : true;
  const suggestions = space && !found && draft.length >= 2 ? suggest(space, draft) : [];
  const commit = (w: string) => {
    const v = w.trim().toLowerCase();
    setDraft(v);
    onChange(v);
  };
  return (
    <div className={big ? "field field-big" : "field"}>
      <label htmlFor={inputId}>{label}</label>
      <input
        id={inputId}
        value={draft}
        autoComplete="off"
        autoCapitalize="none"
        spellCheck={false}
        maxLength={40}
        onChange={(e) => {
          setDraft(e.target.value);
          // while the model loads, accept the text as typed; once loaded, only real vocabulary words
          if (!space || space.lookup(e.target.value) !== undefined) onChange(e.target.value.trim().toLowerCase());
        }}
        onKeyDown={(e) => e.key === "Enter" && commit(draft)}
        onBlur={() => found && commit(draft)}
        aria-invalid={!found && draft.length > 0}
        aria-describedby={`${inputId}-hint`}
      />
      <p id={`${inputId}-hint`} className="hint" aria-live="polite">
        {draft.length === 0 ? "Type a word from the novel." : !space ? "Loading the word model…" : found ? "" : (
          <>
            “{draft}” isn’t in this model’s vocabulary (words need at least 5 uses).
            {suggestions.length > 0 && <> Try {suggestions.map((s, i) => (
              <span key={s}>{i > 0 && ", "}<button type="button" className="link" onClick={() => commit(s)}>{s}</button></span>
            ))}.</>}
          </>
        )}
      </p>
    </div>
  );
}

function suggest(space: VectorSpace, draft: string): string[] {
  const f = fold(draft);
  const out: string[] = [];
  for (let i = 0; i < space.n && out.length < 5; i++) {
    const w = fold(space.word(i));
    if (w.startsWith(f.slice(0, Math.max(2, f.length - 1)))) out.push(space.word(i));
  }
  return out;
}

export function ScoreBar({ score, label }: { score: number; label?: string }) {
  const pct = Math.max(0, Math.min(1, score)) * 100;
  return (
    <span className="scorebar" aria-label={label ?? `similarity ${score.toFixed(2)}`}>
      <span className="scorebar-track" aria-hidden="true"><span className="scorebar-fill" style={{ width: `${pct}%` }} /></span>
      <span className="scorebar-value">{score.toFixed(2)}</span>
    </span>
  );
}

/** Frequency and stability flags for a word: honest uncertainty, in words, never color alone. */
export function WordFlags({ space, index }: { space: VectorSpace; index: number }) {
  const count = space.count(index);
  const stab = space.stability(index);
  return (
    <ul className="flags">
      <li>Appears <strong>{count.toLocaleString()}</strong> times in the training text.</li>
      {count < LOW_COUNT && <li className="flag-warn">Rare word: with fewer than {LOW_COUNT} uses, its neighbors are shaky.</li>}
      {stab !== undefined && (
        <li className={stab < UNSTABLE ? "flag-warn" : undefined}>
          {stab < UNSTABLE
            ? `Unstable neighbors: retraining with other random seeds keeps only ${Math.round(stab * 100)}% of its top 10 (Jaccard).`
            : `Stable neighbors: retraining with other random seeds keeps ${Math.round(stab * 100)}% of its top 10 (Jaccard).`}
        </li>
      )}
    </ul>
  );
}

/** Sentences from the cleaned text containing every given word. */
export function PassageList({ words, max = 3, onIds }: { words: string[]; max?: number; onIds?: (ids: number[]) => void }) {
  const key = words.map(fold).join("|");
  const state = useAsync(async () => {
    const [lists, books] = await Promise.all([Promise.all(words.map((w) => loadWordIndex(fold(w)))), loadBooks()]);
    const ids = words.length === 1 ? lists[0] : intersect(lists);
    const picked = spread(ids, max);
    const passages = await loadPassages(picked);
    return { total: ids.length, passages, books };
  }, [key, max]);
  useEffect(() => {
    if (state.status !== "loading") passagesReady();
    if (state.status === "ready") onIds?.(state.value.passages.map((p) => p.id));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.status === "ready" ? state.value : null]);
  return (
    <Ready state={state} what="passages">
      {({ total, passages, books }) => total === 0 ? (
        <p className="hint">No sentence in the novel contains {words.length > 1 ? "both words" : "this word as a content word"}.</p>
      ) : (
        <>
          <p className="hint">{total.toLocaleString()} sentence{total === 1 ? "" : "s"} {words.length > 1 ? "contain both words" : "use it"}. Showing {passages.length}, spread across the book.</p>
          <ol className="passages">
            {passages.map((p) => <PassageItem key={p.id} p={p} words={words} book={books[p.book]?.title ?? ""} />)}
          </ol>
        </>
      )}
    </Ready>
  );
}

function PassageItem({ p, words, book }: { p: Passage; words: string[]; book: string }) {
  return (
    <li className="passage">
      <blockquote><Highlight text={p.text} words={words} /></blockquote>
      <cite>{book}, chapter {p.chapter + 1}</cite>
    </li>
  );
}

/** Mark the searched words inside a sentence (text nodes only; never innerHTML). */
function Highlight({ text, words }: { text: string; words: string[] }) {
  const targets = new Set(words.map(fold));
  const parts = text.split(/(\p{L}+)/u);
  return <>{parts.map((part, i) => (targets.has(fold(part)) ? <mark key={i}>{part}</mark> : <span key={i}>{part}</span>))}</>;
}

export function TableToggle({ summary, children }: { summary: string; children: ReactNode }) {
  return (
    <details className="table-toggle">
      <summary>{summary}</summary>
      <div className="table-wrap" tabIndex={0} role="region" aria-label={summary}>{children}</div>
    </details>
  );
}
