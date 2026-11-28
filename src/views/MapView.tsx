import { useMemo, useState } from "react";
import { TableToggle } from "../components/common";
import { pca2 } from "../lib/pca";
import type { VectorSpace } from "../lib/vectors";

const TEAM_NAMES = ["Team 1", "Team 2", "Team 3"];
const SERIES = ["var(--series-1)", "var(--series-2)", "var(--series-3)"];
const SHAPES = ["circle", "square", "diamond"] as const;

function parseSet(set: string): string[][] {
  const teams = set.split(";").slice(0, 3).map((t) => t.split(",").map((w) => w.trim().toLowerCase()).filter(Boolean).slice(0, 8));
  while (teams.length < 3) teams.push([]);
  return teams;
}

/** Notebook STEP 9: draw the map (2-D PCA) and the cosine-similarity heatmap for 2–3 teams of words. */
export function MapView({ space, set, setSet }: { space: VectorSpace; set: string; setSet: (s: string) => void }) {
  const teams = parseSet(set);
  const [drafts, setDrafts] = useState(teams.map((t) => t.join(", ")));
  const items = useMemo(() => {
    const out: { word: string; index: number; team: number }[] = [];
    const seen = new Set<number>();
    teams.forEach((t, team) => t.forEach((w) => {
      const i = space.lookup(w);
      if (i !== undefined && !seen.has(i)) { seen.add(i); out.push({ word: space.display(i), index: i, team }); }
    }));
    return out;
  }, [space, set]); // eslint-disable-line react-hooks/exhaustive-deps
  const missing = teams.flat().filter((w) => space.lookup(w) === undefined);
  const { xy, explained } = useMemo(() => pca2(items.map((it) => space.row(it.index))), [items, space]);
  const sim = useMemo(() => items.map((x) => items.map((y) => space.similarity(x.index, y.index))), [items, space]);

  const apply = () => setSet(drafts.map((d) => d.split(/[,\s]+/).filter(Boolean).join(",")).join(";"));
  return (
    <section aria-labelledby="map-title">
      <h2 id="map-title">Map of words</h2>
      <p className="lede">Pick 2–3 teams of words you expect to cluster. The map squashes 100 dimensions into two (PCA), so treat distances as a sketch; the heatmap shows the exact cosine similarities.</p>
      <form className="teams" onSubmit={(e) => { e.preventDefault(); apply(); }}>
        {TEAM_NAMES.map((name, t) => (
          <div className="field" key={name}>
            <label htmlFor={`team-${t}`}><Swatch team={t} /> {name}</label>
            <input id={`team-${t}`} value={drafts[t]} onChange={(e) => setDrafts(drafts.map((d, k) => (k === t ? e.target.value : d)))} />
          </div>
        ))}
        <button type="submit" className="primary">Update map</button>
      </form>
      {missing.length > 0 && <p className="hint">Not in this model’s vocabulary: {missing.join(", ")}.</p>}
      {items.length >= 2 ? (
        <>
          <Scatter items={items} xy={xy} explained={explained} />
          <Heatmap items={items} sim={sim} />
        </>
      ) : <p className="hint">Add at least two words that are in the vocabulary.</p>}
    </section>
  );
}

function Swatch({ team }: { team: number }) {
  return (
    <svg width="14" height="14" aria-hidden="true" className="swatch">
      <Marker shape={SHAPES[team]} x={7} y={7} r={5} fill={SERIES[team]} />
    </svg>
  );
}

function Marker({ shape, x, y, r, fill }: { shape: (typeof SHAPES)[number]; x: number; y: number; r: number; fill: string }) {
  if (shape === "square") return <rect x={x - r * 0.9} y={y - r * 0.9} width={r * 1.8} height={r * 1.8} rx={2} fill={fill} />;
  if (shape === "diamond") return <path d={`M${x},${y - r * 1.2}L${x + r * 1.2},${y}L${x},${y + r * 1.2}L${x - r * 1.2},${y}Z`} fill={fill} />;
  return <circle cx={x} cy={y} r={r} fill={fill} />;
}

function Scatter({ items, xy, explained }: { items: { word: string; index: number; team: number }[]; xy: [number, number][]; explained: [number, number] }) {
  const [hover, setHover] = useState<number | null>(null);
  const W = 640, H = 420, pad = 48;
  const xs = xy.map((p) => p[0]), ys = xy.map((p) => p[1]);
  const [x0, x1] = [Math.min(...xs), Math.max(...xs)], [y0, y1] = [Math.min(...ys), Math.max(...ys)];
  const sx = (v: number) => pad + ((v - x0) / (x1 - x0 || 1)) * (W - 2 * pad);
  const sy = (v: number) => H - pad - ((v - y0) / (y1 - y0 || 1)) * (H - 2 * pad);
  const used = [...new Set(items.map((i) => i.team))];
  return (
    <figure className="chart">
      <figcaption>
        <strong>Where the words sit</strong> (PCA of the normalized vectors; the two axes keep {Math.round((explained[0] + explained[1]) * 100)}% of the spread)
      </figcaption>
      <ul className="legend">{used.map((t) => <li key={t}><Swatch team={t} /> {TEAM_NAMES[t]}</li>)}</ul>
      <svg viewBox={`0 0 ${W} ${H}`} role="group" aria-label="Scatter plot of the words after PCA. The table below lists the coordinates." className="chart-svg">
        <line x1={pad} x2={W - pad} y1={H - pad} y2={H - pad} className="axis" />
        <line x1={pad} x2={pad} y1={pad} y2={H - pad} className="axis" />
        <text x={W - pad} y={H - pad + 30} textAnchor="end" className="axis-label">PC1 ({Math.round(explained[0] * 100)}% of spread)</text>
        <text x={pad - 30} y={pad} textAnchor="start" className="axis-label" transform={`rotate(-90 ${pad - 30} ${pad})`} dx={-(H - 2 * pad)}>PC2 ({Math.round(explained[1] * 100)}%)</text>
        {items.map((it, k) => (
          <g key={it.index} tabIndex={0} role="button" aria-label={`${it.word}, ${TEAM_NAMES[it.team]}`} className="mark"
             onMouseEnter={() => setHover(k)} onMouseLeave={() => setHover(null)} onFocus={() => setHover(k)} onBlur={() => setHover(null)}>
            <circle cx={sx(xy[k][0])} cy={sy(xy[k][1])} r={16} fill="transparent" />
            <Marker shape={SHAPES[it.team]} x={sx(xy[k][0])} y={sy(xy[k][1])} r={hover === k ? 7 : 5.5} fill={SERIES[it.team]} />
            <text x={sx(xy[k][0]) + 9} y={sy(xy[k][1]) - 8} className="point-label">{it.word}</text>
          </g>
        ))}
        {hover !== null && (
          <g className="tooltip" transform={`translate(${Math.min(sx(xy[hover][0]) + 12, W - 190)},${Math.max(sy(xy[hover][1]) + 10, 10)})`}>
            <rect width="180" height="44" rx="6" />
            <text x="10" y="18">{items[hover].word}</text>
            <text x="10" y="35" className="tooltip-sub">{TEAM_NAMES[items[hover].team]}, x {xy[hover][0].toFixed(2)}, y {xy[hover][1].toFixed(2)}</text>
          </g>
        )}
      </svg>
      <TableToggle summary="Show the map as a table">
        <table>
          <thead><tr><th scope="col">Word</th><th scope="col">Team</th><th scope="col">PC1</th><th scope="col">PC2</th></tr></thead>
          <tbody>{items.map((it, k) => <tr key={it.index}><th scope="row">{it.word}</th><td>{TEAM_NAMES[it.team]}</td><td>{xy[k][0].toFixed(3)}</td><td>{xy[k][1].toFixed(3)}</td></tr>)}</tbody>
        </table>
      </TableToggle>
    </figure>
  );
}

/** Diverging scale: blue (−1) through a neutral gray (0) to crimson (+1). */
function cellColor(v: number): string {
  const t = Math.max(-1, Math.min(1, v));
  return t >= 0
    ? `color-mix(in oklab, var(--div-pos) ${Math.round(t * 100)}%, var(--div-mid))`
    : `color-mix(in oklab, var(--div-neg) ${Math.round(-t * 100)}%, var(--div-mid))`;
}

function Heatmap({ items, sim }: { items: { word: string; index: number; team: number }[]; sim: number[][] }) {
  const [hover, setHover] = useState<[number, number] | null>(null);
  const n = items.length, cell = 44, left = 104, top = 104;
  const W = left + n * cell + 8, H = top + n * cell + 8;
  return (
    <figure className="chart">
      <figcaption><strong>Cosine similarity for every pair</strong> (crimson = close, gray = unrelated, blue = opposite directions)</figcaption>
      <div className="chart-scroll" tabIndex={0} role="region" aria-label="Heatmap, scrollable">
        <svg viewBox={`0 0 ${W} ${H}`} width={W} role="img" aria-label="Heatmap of cosine similarities. The table below lists every value." className="chart-svg heatmap">
          {items.map((it, r) => (
            <g key={`r${it.index}`}>
              <text x={left - 8} y={top + r * cell + cell / 2 + 4} textAnchor="end" className="point-label">{it.word}</text>
              <text transform={`translate(${left + r * cell + cell / 2 + 4},${top - 8}) rotate(-50)`} className="point-label">{it.word}</text>
              {items.map((jt, c) => (
                <g key={`c${jt.index}`} onMouseEnter={() => setHover([r, c])} onMouseLeave={() => setHover(null)}>
                  <rect x={left + c * cell + 1} y={top + r * cell + 1} width={cell - 2} height={cell - 2} rx={3} style={{ fill: cellColor(sim[r][c]) }} />
                  <text x={left + c * cell + cell / 2} y={top + r * cell + cell / 2 + 4} textAnchor="middle" className={Math.abs(sim[r][c]) > 0.55 ? "cell-label on-dark" : "cell-label"}>{sim[r][c].toFixed(2)}</text>
                </g>
              ))}
            </g>
          ))}
        </svg>
      </div>
      <p className="hint" aria-live="polite">{hover ? `${items[hover[0]].word} and ${items[hover[1]].word}: ${sim[hover[0]][hover[1]].toFixed(4)}` : "Hover a cell for the exact value."}</p>
      <TableToggle summary="Show the heatmap as a table">
        <table>
          <thead><tr><th scope="col">Word</th>{items.map((it) => <th scope="col" key={it.index}>{it.word}</th>)}</tr></thead>
          <tbody>{items.map((it, r) => <tr key={it.index}><th scope="row">{it.word}</th>{sim[r].map((v, c) => <td key={c}>{v.toFixed(2)}</td>)}</tr>)}</tbody>
        </table>
      </TableToggle>
    </figure>
  );
}
