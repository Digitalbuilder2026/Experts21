import {
  CHUNK_SIZE, DATA_ROOT,
  type Book, type CharactersFile, type EmotionFile, type ModelMeta, type ModelName, type SentenceChunk, type VocabFile,
} from "./contract";
import { decodeF32, VectorSpace } from "./vectors";

const cache = new Map<string, Promise<unknown>>();

function once<T>(key: string, load: () => Promise<T>): Promise<T> {
  if (!cache.has(key)) {
    const p = load().catch((e) => {
      cache.delete(key); // allow a retry after a network error
      throw e;
    });
    cache.set(key, p);
  }
  return cache.get(key) as Promise<T>;
}

async function getJson<T>(path: string): Promise<T> {
  const r = await fetch(`${DATA_ROOT}/${path}`);
  if (!r.ok) throw new Error(`Couldn't load ${path} (HTTP ${r.status}).`);
  return r.json() as Promise<T>;
}

export function loadModel(name: ModelName): Promise<VectorSpace> {
  return once(`model:${name}`, async () => {
    const [vocab, meta, buf] = await Promise.all([
      getJson<VocabFile>(`${name}/vocab.json`),
      getJson<ModelMeta>(`${name}/meta.json`),
      // low priority: let the small files (passages, labels) arrive first on slow connections
      fetch(`${DATA_ROOT}/${name}/vectors.f32.bin`, { priority: "low" } as RequestInit).then((r) => {
        if (!r.ok) throw new Error(`Couldn't load the ${name} vectors (HTTP ${r.status}).`);
        return r.arrayBuffer();
      }),
    ]);
    return new VectorSpace(vocab, decodeF32(buf), meta.dim);
  });
}

export const loadMeta = (name: ModelName) => once(`meta:${name}`, () => getJson<ModelMeta>(`${name}/meta.json`));
export const loadBooks = () => once("books", () => getJson<Book[]>("shared/books.json"));
/** Sentence ids for one accent-folded word; the index is split into small files by the first two letters. */
export async function loadWordIndex(folded: string): Promise<number[]> {
  const letter = /^[a-z]{2}/.test(folded) ? folded.slice(0, 2) : "_";
  const part = await once(`index:${letter}`, () => getJson<Record<string, number[]>>(`shared/index/${letter}.json`));
  return part[folded] ?? [];
}
export const loadCharacters = () => once("characters", () => getJson<CharactersFile>("shared/characters.json"));
export const loadEmotion = () => once("emotion", () => getJson<EmotionFile>("shared/emotion.json"));

function loadChunk(n: number): Promise<SentenceChunk> {
  return once(`chunk:${n}`, () => getJson<SentenceChunk>(`shared/sentences/${String(n).padStart(3, "0")}.json`));
}

export interface Passage {
  id: number;
  text: string;
  book: number;
  chapter: number;
}

export async function loadPassages(ids: number[]): Promise<Passage[]> {
  const chunks = [...new Set(ids.map((id) => Math.floor(id / CHUNK_SIZE)))];
  const loaded = new Map(await Promise.all(chunks.map(async (c) => [c, await loadChunk(c)] as const)));
  return ids.map((id) => {
    const chunk = loaded.get(Math.floor(id / CHUNK_SIZE))!;
    const [text, book, chapter] = chunk.rows[id - chunk.start];
    return { id, text, book, chapter };
  });
}

/** Spread picks across the book instead of taking the first n. */
export function spread<T>(items: T[], n: number): T[] {
  if (items.length <= n) return items;
  return Array.from({ length: n }, (_, i) => items[Math.floor(((i + 0.5) * items.length) / n)]);
}

/** Sentence ids where every word appears (intersection of sorted id lists). */
export function intersect(lists: number[][]): number[] {
  if (!lists.length || lists.some((l) => !l?.length)) return [];
  const [first, ...rest] = [...lists].sort((a, b) => a.length - b.length);
  const sets = rest.map((l) => new Set(l));
  return first.filter((id) => sets.every((s) => s.has(id)));
}

/**
 * Resolves when the first passages are on screen (or after `ms`), so the large vector download
 * doesn't compete with the text a reader sees first on a slow connection.
 */
let markPassages: () => void = () => {};
const passagesShown = new Promise<void>((r) => { markPassages = r; });
export const passagesReady = () => markPassages();
export const afterFirstPassages = (ms = 2000) => Promise.race([passagesShown, new Promise<void>((r) => setTimeout(r, ms))]);
