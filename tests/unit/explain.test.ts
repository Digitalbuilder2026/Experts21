// The Netlify Function: key handling, validation, rate limiting, and that it never trusts browser-sent numbers.
import { readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";
import { handleExplain, parseRequest, type Deps } from "../../netlify/lib/explain-core";

const root = new URL("../../public/data/v1/", import.meta.url);
const fetchData = async (path: string) => new Response(readFileSync(new URL(path, root)));
const post = (body: unknown) => new Request("https://example.org/api/explain", { method: "POST", body: JSON.stringify(body) });
let ip = 0;
const nextIp = () => `10.0.0.${ip++}`;

function deps(over: Partial<Deps> = {}): Deps {
  return {
    apiKeyPresent: true,
    fetchData,
    callClaude: vi.fn(async () => ({ text: "They share contexts.", model: "claude-opus-5-5", refused: false })),
    ...over,
  };
}

describe("parseRequest", () => {
  it("accepts a valid request and caps passages at 5", () => {
    const r = parseRequest({ model: "classroom", a: "War", b: "peace", passages: [1, 2, 3, 4, 5, 6, 7] });
    expect(r).toEqual({ model: "classroom", a: "war", b: "peace", passages: [1, 2, 3, 4, 5] });
  });
  it.each([
    [{ model: "gpt", a: "war", b: "peace" }, "Unknown model."],
    [{ model: "classroom", a: "<script>", b: "peace" }, "The first word must be letters only (max 40)."],
    [{ model: "classroom", a: "war", b: "peace", passages: ["x"] }, "Passage ids must be whole numbers."],
  ])("rejects %j", (body, msg) => expect(parseRequest(body)).toBe(msg));
});

describe("handleExplain", () => {
  it("returns 503 with a clear message when ANTHROPIC_API_KEY is missing", async () => {
    const d = deps({ apiKeyPresent: false });
    const r = await handleExplain(post({ model: "classroom", a: "war", b: "peace", passages: [] }), nextIp(), d);
    expect(r.status).toBe(503);
    expect((await r.json()).error).toMatch(/ANTHROPIC_API_KEY/);
    expect(d.callClaude).not.toHaveBeenCalled();
  });

  it("only accepts POST", async () => {
    const r = await handleExplain(new Request("https://example.org/api/explain"), nextIp(), deps());
    expect(r.status).toBe(405);
  });

  it("recomputes the score server-side and sends passages read by id", async () => {
    const d = deps();
    const r = await handleExplain(post({ model: "classroom", a: "war", b: "peace", passages: [0], score: 0.99 }), nextIp(), d);
    expect(r.status).toBe(200);
    const body = await r.json();
    expect(body.score).toBeCloseTo(0.7959, 4);
    expect(body.text).toBe("They share contexts.");
    const [system, user] = (d.callClaude as ReturnType<typeof vi.fn>).mock.calls[0];
    expect(system).toMatch(/War and Peace/);
    expect(user).toMatch(/Cosine similarity: 0\.7959/);
    expect(user).toMatch(/<passage 1>“Well, Prince, so Genoa and Lucca/);
  });

  it("rejects words outside the vocabulary", async () => {
    const r = await handleExplain(post({ model: "classroom", a: "war", b: "spaceship", passages: [] }), nextIp(), deps());
    expect(r.status).toBe(400);
  });

  it("maps a refusal to 422", async () => {
    const r = await handleExplain(post({ model: "cleaned", a: "war", b: "peace", passages: [] }), nextIp(),
      deps({ callClaude: async () => ({ text: "", model: "m", refused: true }) }));
    expect(r.status).toBe(422);
  });

  it("rate-limits one address after 8 requests a minute", async () => {
    const who = nextIp();
    const d = deps({ now: () => 1_000 });
    const codes = [];
    for (let i = 0; i < 9; i++) codes.push((await handleExplain(post({ model: "classroom", a: "war", b: "peace", passages: [] }), who, d)).status);
    expect(codes.slice(0, 8).every((c) => c === 200)).toBe(true);
    expect(codes[8]).toBe(429);
  });
});

describe("no secrets in the browser bundle", () => {
  it("src/ never mentions the API key variable or the Anthropic SDK", async () => {
    const { execSync } = await import("node:child_process");
    const hits = execSync("grep -rlE 'ANTHROPIC_API_KEY|@anthropic-ai/sdk' src || true", { encoding: "utf8" }).trim();
    expect(hits).toBe("");
  });
});
