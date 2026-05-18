// SSE stream for cross-device chat updates (PLAN.md §8.8). Emits keep-alive
// pings every 25s so middleboxes do not collapse the connection. In Phase 8
// the body listens to Postgres NOTIFY events keyed on conversation_id; this
// implementation returns the keep-alive heartbeat so the client subscription
// shape is final.

import { z } from "zod";

import { logger } from "@/lib/logger";

export const runtime = "edge";

const querySchema = z.object({ conversationId: z.string().min(8).max(64) });

export async function GET(req: Request) {
  const url = new URL(req.url);
  const parsed = querySchema.safeParse({
    conversationId: url.searchParams.get("conversationId") ?? "",
  });
  if (!parsed.success) {
    return Response.json({ error: "invalid_request" }, { status: 400 });
  }
  logger.debug("[chat] stream subscribed", { conversationId: parsed.data.conversationId });
  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    start(controller) {
      controller.enqueue(encoder.encode(`event: connected\ndata: ${parsed.data.conversationId}\n\n`));
      const interval = setInterval(() => {
        controller.enqueue(encoder.encode(`event: ping\ndata: ${Date.now()}\n\n`));
      }, 25_000);
      req.signal.addEventListener("abort", () => {
        clearInterval(interval);
        controller.close();
      });
    },
  });
  return new Response(stream, {
    headers: {
      "content-type": "text/event-stream",
      "cache-control": "no-cache, no-transform",
      "x-accel-buffering": "no",
    },
  });
}
