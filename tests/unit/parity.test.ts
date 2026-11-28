// The browser math must reproduce gensim (and therefore the notebook) for the Classroom model.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { pca2 } from "../../src/lib/pca";
import { decodeF32, VectorSpace } from "../../src/lib/vectors";

const root = new URL("../../public/data/v1/", import.meta.url);
function space(name: string) {
  const vocab = JSON.parse(readFileSync(new URL(`${name}/vocab.json`, root), "utf8"));
  const meta = JSON.parse(readFileSync(new URL(`${name}/meta.json`, root), "utf8"));
  const buf = readFileSync(new URL(`${name}/vectors.f32.bin`, root));
  return new VectorSpace(vocab, decodeF32(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength)), meta.dim);
}
const cls = space("classroom");
const parity = JSON.parse(readFileSync(new URL("classroom/parity.json", root), "utf8"));
const at = (w: string) => cls.lookup(w)!;

describe("Classroom model matches the notebook (gensim)", () => {
  it("has the notebook's vocabulary size and counts", () => {
    expect(cls.n).toBe(6581);
    for (const [w, c] of Object.entries(parity.counts)) expect(cls.count(at(w))).toBe(c);
  });

  it("reproduces war ~ peace = 0.7959 (notebook STEP 7)", () => {
    expect(cls.similarity(at("war"), at("peace"))).toBeCloseTo(0.7959, 4);
  });

  it("reproduces every pair score within 1e-4", () => {
    for (const [pair, score] of Object.entries(parity.pairs)) {
      const [a, b] = pair.split("|");
      expect(Math.abs(cls.similarity(at(a), at(b)) - (score as number))).toBeLessThan(1e-4);
    }
  });

  it("reproduces the top-10 neighbors in the same order (notebook STEP 6)", () => {
    for (const [w, expected] of Object.entries(parity.neighbors) as [string, [string, number][]][]) {
      const got = cls.neighbors(at(w), 10);
      expect(got.map((n) => n.word)).toEqual(expected.map(([x]) => x));
      got.forEach((n, i) => expect(Math.abs(n.score - expected[i][1])).toBeLessThan(1e-4));
    }
    expect(cls.neighbors(at("war"), 1)[0].word).toBe("victory");
  });

  it("reproduces king - man + woman (notebook STEP 8, gensim 3COSADD)", () => {
    const got = cls.analogy(at("man"), at("king"), at("woman"), 5);
    expect(got.map((n) => n.word)).toEqual(parity.analogy["king-man+woman"].map(([x]: [string]) => x));
    expect(got[0].word).toBe("debauchery");
  });
});

describe("lookups, the 10-epoch model and PCA", () => {
  it("finds accented words without accents", () => {
    expect(cls.word(cls.lookup("natasha")!)).toBe("natásha");
    expect(cls.lookup("NAPOLEON")).toBe(cls.lookup("napoleon"));
    expect(cls.lookup("zzzz")).toBeUndefined();
  });

  it("matches the notebook's 10-epoch experiment (STEP 11)", () => {
    const ten = space("classroom-10ep");
    expect(ten.similarity(ten.lookup("war")!, ten.lookup("peace")!)).toBeCloseTo(0.6378, 4);
    expect(ten.similarity(ten.lookup("war")!, ten.lookup("victory")!)).toBeCloseTo(0.6567, 4);
  });

  it("cleaned model has no Gutenberg boilerplate and folds accents", () => {
    const cln = space("cleaned");
    expect(cln.lookup("gutenberg")).toBeUndefined();
    expect(cln.vocab.words).toContain("natasha");
    expect(cln.display(cln.lookup("natasha")!)).toBe("natásha");
  });

  it("PCA explains a sensible share of variance and is deterministic", () => {
    const rows = ["war", "army", "battle", "love", "pity", "friendship"].map((w) => cls.row(at(w)));
    const a = pca2(rows), b = pca2(rows);
    expect(a.xy).toEqual(b.xy);
    expect(a.explained[0]).toBeGreaterThan(a.explained[1]);
    expect(a.explained[0] + a.explained[1]).toBeLessThanOrEqual(1.0001);
    // war and love land on opposite sides of PC1
    expect(Math.sign(a.xy[0][0])).not.toBe(Math.sign(a.xy[3][0]));
  });
});
