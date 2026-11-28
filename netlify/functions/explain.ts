import type { Config, Context } from "@netlify/functions";
import Anthropic from "@anthropic-ai/sdk";
import { DEFAULT_CLAUDE_MODEL, handleExplain, makeClaudeCaller } from "../lib/explain-core";

const apiKey = process.env.ANTHROPIC_API_KEY;
const client = apiKey ? new Anthropic({ apiKey, timeout: 25_000, maxRetries: 0 }) : undefined;
const claudeModel = process.env.CLAUDE_MODEL || DEFAULT_CLAUDE_MODEL;

export default async (req: Request, context: Context) => {
  const origin = new URL(req.url).origin;
  return handleExplain(req, context.ip ?? "unknown", {
    apiKeyPresent: Boolean(client),
    fetchData: (path) => fetch(`${origin}/data/v1/${path}`),
    callClaude: client ? makeClaudeCaller(client, claudeModel) : async () => { throw new Error("no key"); },
  });
};

export const config: Config = { path: "/api/explain" };
