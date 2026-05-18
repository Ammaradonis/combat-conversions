// Ask Sensei chat endpoint (PLAN.md §8.2).
//
// Streams text + tool-call events over SSE. The route stays runtime-agnostic
// so the same code path runs whether or not ANTHROPIC_API_KEY is present —
// when the key is set, the model performs the turn; without it, the
// deterministic offline fallback inside @/lib/ai/sensei carries the load.

import { z } from "zod";

import { recordAiCost, isBudgetExceeded } from "@/lib/ai/cost-log";
import { extractIp, rateLimit, RATE_LIMITS, logRateLimitExceeded } from "@/lib/ai/rate-limit";
import { streamTurn, type SenseiMessage } from "@/lib/ai/sensei";
import { classifyChatInput, SENSEI_TOKEN_LIMITS } from "@cc/ai/guardrails";
import { logger } from "@/lib/logger";

export const runtime = "edge";

const requestSchema = z.object({
  conversationId: z.string().min(8).max(64),
  messages: z
    .array(
      z.object({
        role: z.enum(["system", "user", "assistant", "tool"]),
        content: z.string().max(SENSEI_TOKEN_LIMITS.maxInputTokens * 4),
        toolName: z.string().optional(),
        toolCallId: z.string().optional(),
      }),
    )
    .min(1)
    .max(40),
});

export async function POST(req: Request) {
  const ip = extractIp(req);
  if (isBudgetExceeded()) {
    return Response.json({ error: "daily_ai_budget_exceeded" }, { status: 429 });
  }
  const verdict = rateLimit({
    key: `chat:${ip}`,
    limit: RATE_LIMITS.chat.limitPerMin,
    windowMs: RATE_LIMITS.chat.windowMs,
  });
  if (!verdict.ok) {
    logRateLimitExceeded("chat", `chat:${ip}`);
    return Response.json({ error: "rate_limited", retryAfterMs: verdict.retryAfterMs }, { status: 429 });
  }

  const json = await req.json().catch(() => null);
  const parsed = requestSchema.safeParse(json);
  if (!parsed.success) {
    return Response.json({ error: "invalid_request", details: parsed.error.flatten() }, { status: 400 });
  }
  const messages = parsed.data.messages as SenseiMessage[];
  const lastUser = messages.findLast((message) => message.role === "user");
  if (lastUser) {
    const input = classifyChatInput(lastUser.content);
    if (!input.ok && input.reason === "input_too_long") {
      return Response.json({ error: "input_too_long" }, { status: 400 });
    }
  }

  const start = Date.now();
  const stream = streamTurn(messages);

  // Fire-and-forget cost log so the response stream is not delayed.
  void recordAiCost({
    feature: "chat",
    model: process.env.ANTHROPIC_API_KEY ? "claude-sonnet-4-6" : "offline-fallback",
    promptTokens: messages.reduce((sum, message) => sum + message.content.length / 4, 0),
    completionTokens: 0,
    costCents: process.env.ANTHROPIC_API_KEY ? 6 : 0,
    latencyMs: Date.now() - start,
    conversationId: parsed.data.conversationId,
  }).catch((error) => {
    logger.warn("[chat] cost log failed", { error: error instanceof Error ? error.message : String(error) });
  });

  return new Response(stream, {
    headers: {
      "content-type": "text/event-stream; charset=utf-8",
      "cache-control": "no-cache, no-transform",
      connection: "keep-alive",
      "x-rate-limit-remaining": String(verdict.remaining),
    },
  });
}
