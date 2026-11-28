# 09: Claude Feature ("Explain this score") via a Netlify Function: BUILT

> **Owner decision (2026-11-28): build it.** It's implemented in `netlify/functions/explain.ts` (the entry point) and `netlify/lib/explain-core.ts` (the logic, unit-tested in `tests/unit/explain.test.ts`).
> The key comes only from the `ANTHROPIC_API_KEY` environment variable in Netlify. The design below is what was built; the code is the source of truth.

Use this only for roadmap items such as "Explain this result" or "Ask the book" (`08` #7). The core app needs no LLM.

## Design
- **Endpoint:** `POST /api/explain` (Netlify Function, TypeScript, `@anthropic-ai/sdk`).
- **Input:** `{ words: [...], scores: [...], passages: [ids] }`. The server looks up the passage text itself from the static index; it never trusts client-sent text as instructions.
- **Prompt:** a fixed system prompt ("You are a literature-and-NLP tutor. Explain why a Word2Vec model trained only on *War and Peace* places these words close together, citing the given passages. Say plainly when the score likely reflects shared context rather than meaning.") with the passages passed as quoted data.
- **Model:** `claude-opus-5-5` is the current default. Consider `claude-haiku-5-5` for cost if the owner chooses it. That is the owner's decision; record it in `11`.
- **Guardrails:** per-IP rate limit (Netlify Edge or Blobs counter), `max_tokens` cap, input length caps, and a cached response per (words, model) key in Netlify Blobs.
- **Secrets:** `ANTHROPIC_API_KEY` as a Netlify secret env var, scoped to Functions. Never in Vite `VITE_*` vars (those are exposed to the client).

## Minimal shape (verify against the current SDK docs before coding)
```ts
// netlify/functions/explain.mts
import type { Config, Context } from "@netlify/functions";
import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic(); // reads ANTHROPIC_API_KEY from env

export default async (req: Request, _context: Context) => {
  const { words } = await req.json();
  // ...validate input, load passages server-side...
  const response = await client.messages.create({
    model: "claude-opus-5-5",
    max_tokens: 16000,
    system: "You are a literature-and-NLP tutor...",
    messages: [{ role: "user", content: `Words: ${words.join(", ")}\nPassages:\n...` }],
  });
  if (response.stop_reason === "refusal") return Response.json({ error: "declined" }, { status: 422 });
  const text = response.content.flatMap(b => (b.type === "text" ? [b.text] : [])).join("");
  return Response.json({ text });
};

export const config: Config = { path: "/api/explain" };
```
Notes for the Backend agent: on Opus 5.5, do not send `temperature`/`top_p`, `budget_tokens`, or assistant prefill (they return 400s). Effort defaults to `medium`; set `output_config.effort` explicitly
(`low` is fine for short explanations). Consider streaming for longer answers, and the server-side refusal `fallbacks` option
(beta) described in the Claude API docs. Re-check all of these against `platform.claude.com` docs at build time.
