import { forceCenter, forceCollide, forceLink, forceManyBody, forceSimulation, forceX, forceY, type SimulationNodeDatum } from "d3-force";
import { useMemo, useState } from "react";
import { Ready, TableToggle } from "../components/common";
import { useAsync } from "../hooks";
import type { Book, CharactersFile } from "../lib/contract";
import { loadBooks, loadCharacters } from "../lib/data";

const GROUP_SLOT: Record<string, number> = { "Rostóv": 1, "Bolkónski": 2, "Bezúkhov": 3, "Kurágin": 4, historical: 5 };
const GROUP_LABEL: [string, string][] = [["Rostóv", "Rostóv family"], ["Bolkónski", "Bolkónski family"], ["Bezúkhov", "Pierre (Bezúkhov)"], ["Kurágin", "Kurágin family"], ["historical", "Historical figures"], ["other", "Everyone else"]];
const color = (g: string) => (GROUP_SLOT[g] ? `var(--series-${GROUP_SLOT[g]})` : "var(--neutral-mark)");
const SPOILER_FROM = 12; // Book 12: Hélène's and Prince Andrew's deaths

export function Characters({ book, setBook }: { book: number; setBook: (b: number) => void }) {
  const state = useAsync(() => Promise.all([loadCharacters(), loadBooks()]), []);
  return (
    <section aria-labelledby="chars-title">
      <h2 id="chars-title">Who appears with whom</h2>
      <p className="lede">Two characters are linked when they’re named in the same paragraph; thicker lines mean more often. Drag the slider to read the network up to a Book. It starts at Book 11 so first-time readers don’t meet the big spoilers.</p>
      <div className="chart-slot"><Ready state={state} what="the character network">{([data, books]) => <Network data={data} books={books} book={book} setBook={setBook} />}</Ready></div>
    </section>
  );
}

interface Node extends SimulationNodeDatum { id: string; label: string; group: string; historical: boolean; weight: number; }
interface Link { source: string | Node; target: string | Node; weight: number }

function seeded(seed: number) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 2 ** 32);
}

function Network({ data, books, book, setBook }: { data: CharactersFile; books: Book[]; book: number; setBook: (b: number) => void }) {
  const [selected, setSelected] = useState<string | null>(null);
  const maxBook = books.length - 1; // the Second Epilogue (essay) is excluded from the network
  const upto = Math.min(book, maxBook);
  const sum = (arr: number[]) => arr.slice(0, upto).reduce((a, b) => a + b, 0);
  const { nodes, links } = useMemo(() => {
    const nodes: Node[] = data.nodes.map((n) => ({ id: n.id, label: n.label, group: n.group, historical: n.historical, weight: sum(n.byBook) })).filter((n) => n.weight > 0);
    const ids = new Set(nodes.map((n) => n.id));
    const links: Link[] = data.edges.map((e) => ({ source: e.s, target: e.t, weight: sum(e.byBook) }))
      .filter((l) => l.weight >= 3 && ids.has(l.source as string) && ids.has(l.target as string))
      .sort((a, b) => b.weight - a.weight).slice(0, 90);
    const linked = new Set(links.flatMap((l) => [l.source as string, l.target as string]));
    const shown = nodes.filter((n) => linked.has(n.id));
    const W = 760, H = 560;
    const sim = forceSimulation<Node>(shown).randomSource(seeded(7))
      .force("link", forceLink<Node, Link>(links).id((d) => d.id).distance(115).strength((l) => Math.min(1, l.weight / 80) * 0.6 + 0.05))
      .force("charge", forceManyBody().strength(-420))
      .force("collide", forceCollide<Node>().radius((d) => 14 + Math.sqrt(d.weight) * 0.6))
      .force("x", forceX(W / 2).strength(0.06)).force("y", forceY(H / 2).strength(0.08))
      .force("center", forceCenter(W / 2, H / 2)).stop();
    for (let i = 0; i < 220; i++) sim.tick();
    shown.forEach((n) => { n.x = Math.max(40, Math.min(W - 40, n.x!)); n.y = Math.max(24, Math.min(H - 24, n.y!)); });
    return { nodes: shown, links };
  }, [data, upto]); // eslint-disable-line react-hooks/exhaustive-deps
  const maxW = Math.max(...links.map((l) => l.weight), 1);
  const sel = nodes.find((n) => n.id === selected);
  const selLinks = sel ? links.filter((l) => (l.source as Node).id === sel.id || (l.target as Node).id === sel.id) : [];
  const topLabels = new Set([...nodes].sort((a, b) => b.weight - a.weight).slice(0, 16).map((n) => n.id));
  const bookTitle = books[upto - 1]?.title ?? "";
  return (
    <>
      <div className="slider">
        <label htmlFor="book-slider">Read up to: <strong>{bookTitle}</strong>{books[upto - 1]?.years ? ` (${books[upto - 1].years})` : ""}</label>
        <input id="book-slider" type="range" min={1} max={maxBook} value={upto} onChange={(e) => setBook(Number(e.target.value))} />
        {upto >= SPOILER_FROM && <p className="flag-warn" role="note">Spoilers: from Book 12 on, the links reveal major deaths and marriages.</p>}
      </div>
      <ul className="legend">{GROUP_LABEL.map(([g, label]) => <li key={g}><span className="dot" style={{ background: color(g) }} aria-hidden="true" /> {label}</li>)}</ul>
      <figure className="chart">
        <svg viewBox="0 0 760 560" role="group" aria-label={`Character network up to ${bookTitle}: ${nodes.length} characters, ${links.length} links. The table below lists them.`} className="chart-svg network">
          {links.map((l, k) => {
            const s = l.source as Node, t = l.target as Node;
            const on = !sel || s.id === sel.id || t.id === sel.id;
            return <line key={k} x1={s.x} y1={s.y} x2={t.x} y2={t.y} className="edge" style={{ strokeWidth: 0.6 + (l.weight / maxW) * 7, opacity: on ? 0.55 : 0.08 }} />;
          })}
          {nodes.map((n) => {
            const r = 4 + Math.sqrt(n.weight) * 0.45;
            const dim = sel && sel.id !== n.id && !selLinks.some((l) => (l.source as Node).id === n.id || (l.target as Node).id === n.id);
            return (
              <g key={n.id} className="mark node" tabIndex={0} role="button" aria-pressed={selected === n.id}
                 aria-label={`${n.label}, ${n.weight} mentions`} style={{ opacity: dim ? 0.25 : 1 }}
                 onClick={() => setSelected(selected === n.id ? null : n.id)}
                 onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), setSelected(selected === n.id ? null : n.id))}>
                <circle cx={n.x} cy={n.y} r={r + 2} className="node-ring" />
                <circle cx={n.x} cy={n.y} r={r} style={{ fill: color(n.group) }} />
              </g>
            );
          })}
          {nodes.filter((n) => topLabels.has(n.id) || n.id === selected).map((n) => (
            <text key={`l-${n.id}`} x={n.x! + 4 + Math.sqrt(n.weight) * 0.45 + 4} y={n.y! + 4} className="point-label" aria-hidden="true"
                  style={{ opacity: sel && sel.id !== n.id && !selLinks.some((l) => (l.source as Node).id === n.id || (l.target as Node).id === n.id) ? 0.25 : 1 }}>{n.label}</text>
          ))}
        </svg>
      </figure>
      <div aria-live="polite">
        {sel ? (
          <div className="note">
            <h3>{sel.label}{sel.historical ? " (historical figure, depicted fictionally)" : ""}</h3>
            <p>{sel.weight.toLocaleString()} mentions up to {bookTitle}. Strongest links:</p>
            <ol className="plain-list">
              {[...selLinks].sort((a, b) => b.weight - a.weight).slice(0, 6).map((l) => {
                const other = (l.source as Node).id === sel.id ? (l.target as Node) : (l.source as Node);
                return <li key={other.id}>{other.label} <span className="num">{l.weight} shared paragraphs</span></li>;
              })}
            </ol>
            <p className="hint">Names come from a hand-checked alias list (for example “Natalie” is Natásha). Titles such as “the Emperor” are skipped because they’re ambiguous, so some counts run low.</p>
          </div>
        ) : <p className="hint">Select a character to see their strongest links.</p>}
      </div>
      <TableToggle summary="Show the network as a table">
        <table>
          <thead><tr><th scope="col">Character A</th><th scope="col">Character B</th><th scope="col">Shared paragraphs</th></tr></thead>
          <tbody>{links.map((l, k) => <tr key={k}><td>{(l.source as Node).label}</td><td>{(l.target as Node).label}</td><td>{l.weight}</td></tr>)}</tbody>
        </table>
      </TableToggle>
    </>
  );
}
