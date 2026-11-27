---
name: browser-vector-math
description: "TypeScript vector math for the browser: cosine top-k, gensim-compatible 3COSADD analogy, PCA, Web Workers, int8 dequantization. Use when implementing or testing similarity features in src/lib or workers."
---

# Browser vector math

## Core (vectors are L2-normalized, so cosine = dot)
```ts
export function topK(M: Float32Array, dim: number, q: Float32Array, k: number, exclude = new Set<number>()) {
  const n = M.length / dim, best: [number, number][] = [];
  for (let i = 0; i < n; i++) {
    if (exclude.has(i)) continue;
    let s = 0; const o = i * dim;
    for (let j = 0; j < dim; j++) s += M[o + j] * q[j];
    if (best.length < k || s > best[best.length - 1][1]) {
      best.push([i, s]); best.sort((a, b) => b[1] - a[1]); if (best.length > k) best.pop();
    }
  }
  return best;
}
```
- **Similarity:** `dot(v[a], v[b])`.
- **Analogy (gensim 3COSADD):** `q = normalize(v[B] + v[C] − v[A])`, then `topK(…, exclude {A,B,C})`. This matches `most_similar(positive=[B,C], negative=[A])`.
- **int8:** `f = i8 × scale`, then renormalize each row once at load time.
- **PCA for a 8–15 word subset:** center the rows, then power iteration with deflation for 2 components (or use the `ml-pca` package). Fix the sign so results are deterministic (largest-|x| component positive).

## Performance
- Do the vector work in a Web Worker (`src/workers/vectors.worker.ts`) and transfer the ArrayBuffers instead of copying them.
- 6.6K×100 top-k takes under 5 ms. Don't optimize further without a profile.

## Tests
Vitest against `parity.json`: scores within ±1e-4 of the Python export, the same top-5 order, and the same analogy results.
