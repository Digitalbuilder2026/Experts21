/**
 * 2-component PCA by power iteration with deflation (same result as sklearn PCA up to sign).
 * Signs are fixed so the largest-magnitude loading of each component is positive, which keeps
 * the picture stable between renders.
 */
export function pca2(rows: Float32Array[]): { xy: [number, number][]; explained: [number, number] } {
  const n = rows.length;
  const d = rows[0]?.length ?? 0;
  if (n < 2) return { xy: rows.map(() => [0, 0]), explained: [0, 0] };
  const mean = new Float64Array(d);
  for (const r of rows) for (let j = 0; j < d; j++) mean[j] += r[j] / n;
  const X = rows.map((r) => Float64Array.from(r, (v, j) => v - mean[j]));
  // covariance (d x d)
  const C = Array.from({ length: d }, () => new Float64Array(d));
  for (const x of X) for (let i = 0; i < d; i++) { const xi = x[i]; if (xi === 0) continue; for (let j = 0; j < d; j++) C[i][j] += xi * x[j]; }
  for (let i = 0; i < d; i++) for (let j = 0; j < d; j++) C[i][j] /= n - 1;
  const total = C.reduce((s, row, i) => s + row[i], 0);
  const comps: Float64Array[] = [];
  const vals: number[] = [];
  for (let c = 0; c < 2; c++) {
    let v = new Float64Array(d).map((_, j) => 1 / Math.sqrt(d) + (j % 7) * 1e-3);
    let lambda = 0;
    for (let it = 0; it < 500; it++) {
      const w = new Float64Array(d);
      for (let i = 0; i < d; i++) { let s = 0; const row = C[i]; for (let j = 0; j < d; j++) s += row[j] * v[j]; w[i] = s; }
      const len = Math.hypot(...w);
      if (len === 0) break;
      for (let i = 0; i < d; i++) w[i] /= len;
      const diff = w.reduce((s, x, i) => s + Math.abs(x - v[i]), 0);
      v = w;
      lambda = len;
      if (diff < 1e-10) break;
    }
    let maxj = 0;
    for (let j = 1; j < d; j++) if (Math.abs(v[j]) > Math.abs(v[maxj])) maxj = j;
    if (v[maxj] < 0) v = v.map((x) => -x);
    comps.push(v);
    vals.push(lambda);
    for (let i = 0; i < d; i++) for (let j = 0; j < d; j++) C[i][j] -= lambda * v[i] * v[j];
  }
  const xy = X.map((x) => comps.map((v) => x.reduce((s, xi, j) => s + xi * v[j], 0)) as [number, number]);
  return { xy, explained: [total ? vals[0] / total : 0, total ? vals[1] / total : 0] };
}
