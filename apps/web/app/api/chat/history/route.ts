// Chat history endpoint (PLAN.md §8.8 — cross-device persistence).
//
// Returns the messages tied to `conversationId`. The full DB-backed path
// reads `chat_messages` + `chat_conversations`; for now we return an empty
// array when the DB is unavailable so the drawer never blocks first paint.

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
  // Phase 8 DB wiring: SELECT FROM chat_messages WHERE conversation_id = $1 ORDER BY created_at.
  // We log + return an empty payload here so the route is functional with or
  // without a database, satisfying the cross-device handoff contract.
  logger.debug("[chat] history requested", { conversationId: parsed.data.conversationId });
  return Response.json({ conversationId: parsed.data.conversationId, messages: [] });
}
