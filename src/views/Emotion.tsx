import { useState } from "react";
import { Ready, TableToggle } from "../components/common";
import { useAsync } from "../hooks";
import type { Book, EmotionFile } from "../lib/contract";
import { loadBooks, loadEmotion } from "../lib/data";

export function Emotion() {
  const state = useAsync(() => Promise.all([loadEmotion(), loadBooks()]), []);
  return (
    <section aria-labelledby="emo-title">
      <h2 id="emo-title">The emotional arc, chapter by chapter</h2>
      <p className="lede">Each chapter gets an average tone score from a word list (VADER): above the line reads more positive than the novel’s average, below reads more negative. It’s a rough signal from vocabulary, not a reading of the novel: battle chapters score low partly because of military words.</p>
      <div className="chart-slot"><Ready state={state} what="the emotional arc">{([data, books]) => <Arc data={data} books={books} />}</Ready></div>
    </section>
  );
}

const NUMS = ["One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen"];
/** Short band labels: "Book Seven" -> "7", "First Epilogue" -> "E1". */
function bandLabel(title: string): string {
  if (title.startsWith("First")) return "E1";
  if (title.startsWith("Second")) return "E2";
  const n = NUMS.indexOf(title.replace("Book ", ""));
  return n >= 0 ? String(n + 1) : title;
}

function Arc({ data, books }: { data: EmotionFile; books: Book[] }) {
  const [hover, setHover] = useState<number | null>(null);
  const ch = data.chapters;
  const W = 900, H = 340, L = 44, R = 12, T = 34, B = 40;
  const ymax = Math.max(2.5, ...ch.map((c) => Math.abs(c.z)));
  const x = (i: number) => L + (i / (ch.length - 1)) * (W - L - R);
  const y = (v: number) => T + ((ymax - v) / (2 * ymax)) * (H - T - B);
  const line = ch.map((c, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(c.smooth).toFixed(1)}`).join("");
  const bands = books.map((b) => {
    const idx = ch.filter((c) => c.book === b.id).map((c) => c.i);
    return { b, start: Math.min(...idx), end: Math.max(...idx) };
  }).filter((d) => Number.isFinite(d.start));
  const h = hover !== null ? ch[hover] : null;
  return (
    <figure className="chart">
      <figcaption><strong>Tone per chapter</strong> (5-chapter moving average; dots are single chapters; numbers along the top are Books, E1 and E2 the Epilogues)</figcaption>
      <div className="chart-scroll" tabIndex={0} role="region" aria-label="Tone chart, scrollable">
        <svg viewBox={`0 0 ${W} ${H}`} className="chart-svg arc" role="img" aria-label="Line chart of the tone score across 365 chapters. The table below lists every chapter."
             onMouseLeave={() => setHover(null)}
             onMouseMove={(e) => {
               const rect = (e.currentTarget as SVGSVGElement).getBoundingClientRect();
               const px = ((e.clientX - rect.left) / rect.width) * W;
               setHover(Math.max(0, Math.min(ch.length - 1, Math.round(((px - L) / (W - L - R)) * (ch.length - 1)))));
             }}>
          {bands.map(({ b, start, end }, k) => (
            <g key={b.id}>
              {k % 2 === 0 && <rect x={x(start) - 1} y={T} width={x(end) - x(start) + 2} height={H - T - B} className="band" />}
              <text x={(x(start) + x(end)) / 2} y={T - 10} textAnchor="middle" className="band-label">{bandLabel(b.title)}</text>
            </g>
          ))}
          <line x1={L} x2={W - R} y1={y(0)} y2={y(0)} className="axis" />
          {[-2, -1, 1, 2].map((v) => <text key={v} x={L - 8} y={y(v) + 4} textAnchor="end" className="axis-label">{v > 0 ? `+${v}` : `−${-v}`}</text>)}
          <text x={L - 8} y={y(0) + 4} textAnchor="end" className="axis-label">avg</text>
          {ch.map((c, i) => <circle key={i} cx={x(i)} cy={y(c.z)} r={1.6} className="raw-dot" />)}
          <path d={line} className="arc-line" />
          {h && (
            <g>
              <line x1={x(h.i)} x2={x(h.i)} y1={T} y2={H - B} className="crosshair" />
              <circle cx={x(h.i)} cy={y(h.smooth)} r={5} className="arc-focus" />
              <g transform={`translate(${Math.min(x(h.i) + 10, W - 220)},${T + 6})`} className="tooltip">
                <rect width="210" height="48" rx="6" />
                <text x="10" y="19">{books[h.book]?.title}, chapter {h.chapter}</text>
                <text x="10" y="37" className="tooltip-sub">chapter {h.z >= 0 ? "+" : "−"}{Math.abs(h.z).toFixed(2)}, average {h.smooth >= 0 ? "+" : "−"}{Math.abs(h.smooth).toFixed(2)}</text>
              </g>
            </g>
          )}
          <text x={W - R} y={H - 10} textAnchor="end" className="axis-label">chapters 1–{ch.length}, in reading order</text>
        </svg>
      </div>
      <p className="hint">Method: {data.meta.method}. Lexicon: {data.meta.lexicon}.</p>
      <TableToggle summary="Show every chapter as a table">
        <table>
          <thead><tr><th scope="col">Book</th><th scope="col">Chapter</th><th scope="col">Sentences</th><th scope="col">Tone (z)</th><th scope="col">5-chapter average</th></tr></thead>
          <tbody>{ch.map((c) => <tr key={c.i}><td>{books[c.book]?.title}</td><td>{c.chapter}</td><td>{c.sentences}</td><td>{c.z.toFixed(2)}</td><td>{c.smooth.toFixed(2)}</td></tr>)}</tbody>
        </table>
      </TableToggle>
    </figure>
  );
}
