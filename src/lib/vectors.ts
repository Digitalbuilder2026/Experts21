import type { VocabFile } from "./contract";
import { fold } from "./text";

export interface Neighbor {
  index: number;
  word: string;
  score: number;
}

/**
 * A Word2Vec space whose rows are L2-normalized, so cosine similarity is a dot product.
 * The math mirrors gensim KeyedVectors: similarity(), most_similar() and the 3COSADD analogy.
 */
export class VectorSpace {
  readonly n: number;
  private readonly byWord = new Map<string, number>();
  private readonly byFolded = new Map<string, number>();

  constructor(
    readonly vocab: VocabFile,
    readonly M: Float32Array,
    readonly dim: number,
  ) {
    this.n = vocab.words.length;
    if (M.length !== this.n * dim) throw new Error(`vector size mismatch: ${M.length} != ${this.n}x${dim}`);
    vocab.words.forEach((w, i) => {
      this.byWord.set(w, i);
      const f = fold(w);
      if (!this.byFolded.has(f)) this.byFolded.set(f, i); // words are sorted by frequency: keep the most frequent
    });
  }

  /** Find a word, ignoring case and accents ("natasha" finds "natásha"). */
  lookup(input: string): number | undefined {
    const w = input.toLowerCase().trim();
    return this.byWord.get(w) ?? this.byFolded.get(fold(w));
  }

  word(i: number): string {
    return this.vocab.words[i];
  }
  display(i: number): string {
    return this.vocab.display?.[i] ?? this.vocab.words[i];
  }
  count(i: number): number {
    return this.vocab.counts[i];
  }
  stability(i: number): number | undefined {
    return this.vocab.stability?.[i];
  }

  row(i: number): Float32Array {
    return this.M.subarray(i * this.dim, (i + 1) * this.dim);
  }

  similarity(a: number, b: number): number {
    return dot(this.row(a), this.row(b));
  }

  /** Top-k rows by dot product with a unit query vector, skipping `exclude`. */
  topK(q: Float32Array, k: number, exclude: Set<number> = new Set()): Neighbor[] {
    const best: Neighbor[] = [];
    const { dim, M, n } = this;
    for (let i = 0; i < n; i++) {
      if (exclude.has(i)) continue;
      let s = 0;
      const o = i * dim;
      for (let j = 0; j < dim; j++) s += M[o + j] * q[j];
      if (best.length < k || s > best[best.length - 1].score) {
        best.push({ index: i, word: this.vocab.words[i], score: s });
        best.sort((x, y) => y.score - x.score);
        if (best.length > k) best.pop();
      }
    }
    return best;
  }

  neighbors(i: number, k = 10): Neighbor[] {
    return this.topK(this.row(i), k, new Set([i]));
  }

  /** gensim most_similar(positive=[b, c], negative=[a]): B - A + C, inputs excluded. */
  analogy(a: number, b: number, c: number, k = 5): Neighbor[] {
    const q = new Float32Array(this.dim);
    const ra = this.row(a), rb = this.row(b), rc = this.row(c);
    for (let j = 0; j < this.dim; j++) q[j] = rb[j] + rc[j] - ra[j];
    normalize(q);
    return this.topK(q, k, new Set([a, b, c]));
  }

  /** Rank (1-based) of `target` for the analogy query, or undefined if it is one of the inputs. */
  analogyRank(a: number, b: number, c: number, target: number): number | undefined {
    if ([a, b, c].includes(target)) return undefined;
    const q = new Float32Array(this.dim);
    const ra = this.row(a), rb = this.row(b), rc = this.row(c);
    for (let j = 0; j < this.dim; j++) q[j] = rb[j] + rc[j] - ra[j];
    normalize(q);
    const t = dot(this.row(target), q);
    let rank = 1;
    for (let i = 0; i < this.n; i++) {
      if (i === target || i === a || i === b || i === c) continue;
      if (dot(this.row(i), q) > t) rank++;
    }
    return rank;
  }
}

export function dot(x: Float32Array, y: Float32Array): number {
  let s = 0;
  for (let j = 0; j < x.length; j++) s += x[j] * y[j];
  return s;
}

export function normalize(v: Float32Array): Float32Array {
  const len = Math.hypot(...v);
  if (len > 0) for (let j = 0; j < v.length; j++) v[j] /= len;
  return v;
}

/** Decode a little-endian float32 buffer (every browser we target is little-endian; checked anyway). */
export function decodeF32(buf: ArrayBuffer): Float32Array {
  const littleEndian = new Uint8Array(new Uint16Array([1]).buffer)[0] === 1;
  if (littleEndian) return new Float32Array(buf);
  const view = new DataView(buf);
  const out = new Float32Array(buf.byteLength / 4);
  for (let i = 0; i < out.length; i++) out[i] = view.getFloat32(i * 4, true);
  return out;
}
