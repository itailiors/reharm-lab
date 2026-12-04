import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import { z } from "zod";
import { EXPLAIN_SYSTEM_PROMPT } from "../prompt";

export const MODEL = process.env.EXPLAIN_MODEL || "claude-opus-5-5";

const ExplanationSchema = z.object({
  summary: z.string(),
  deepDive: z.string(),
  recreateRule: z.string(),
});
export type Explanation = z.infer<typeof ExplanationSchema>;

// ── the client, narrowed to the one call this file makes (tests pass a stub; no network in tests) ──
export type ParseParams = Parameters<Anthropic["beta"]["messages"]["parse"]>[0];
export interface ParseResult {
  stop_reason: string | null;
  stop_details?: { category?: string | null } | null;
  parsed_output: Explanation | null;
  model: string;
  usage: { input_tokens: number; output_tokens: number; cache_read_input_tokens?: number | null };
}
export interface ExplainClient {
  beta: { messages: { parse(params: ParseParams): Promise<ParseResult> } };
}

let defaultClient: ExplainClient | null = null;

/** reads ANTHROPIC_API_KEY (or an `ant auth login` profile); a test's stub never constructs it */
export function getDefaultClient(): ExplainClient {
  return (defaultClient ??= new Anthropic() as unknown as ExplainClient);
}

export function requestExplanation(client: ExplainClient, messages: ParseParams["messages"]): Promise<ParseResult> {
  return client.beta.messages.parse({
    model: MODEL,
    max_tokens: 16000,
    // Opus 5.5 defaults to medium effort; set it explicitly. Writing ~150 words from given facts doesn't need more.
    output_config: { effort: "medium", format: betaZodOutputFormat(ExplanationSchema) },
    // If a safety classifier declines, the API retries on a fallback model inside the same call.
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    system: [{ type: "text", text: EXPLAIN_SYSTEM_PROMPT, cache_control: { type: "ephemeral" } }],
    messages: [...messages],
  });
}
