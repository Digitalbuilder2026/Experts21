/** Fold accents and lowercase: "Natásha" -> "natasha". Matches gensim simple_preprocess(deacc=True). */
export function fold(s: string): string {
  return s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();
}

/** Keep only what a vocabulary word can contain (letters), max 40 chars. */
export function cleanWord(s: string): string {
  return s.toLowerCase().replace(/[^\p{L}]/gu, "").slice(0, 40);
}
