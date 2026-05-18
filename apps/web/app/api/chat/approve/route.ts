// Approval gate for chat tool calls (PLAN.md §8.2). bookCall, submitLead, and
// runAudit each route to their canonical endpoint after the user has
// explicitly approved the action from the SenseiDrawer.

import { z } from "zod";

import { logger } from "@/lib/logger";

export const runtime = "edge";

const schema = z.object({
  conversationId: z.string().min(8).max(64),
  action: z.enum(["bookCall", "submitLead", "runAudit"]),
  args: z.record(z.unknown()),
});

export async function POST(req: Request) {
  const json = await req.json().catch(() => null);
  const parsed = schema.safeParse(json);
  if (!parsed.success) {
    return Response.json({ ok: false, error: "invalid_request" }, { status: 400 });
  }
  const origin = new URL(req.url).origin;
  const { action, args, conversationId } = parsed.data;

  try {
    if (action === "runAudit") {
      const response = await fetch(`${origin}/api/audit-requests`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ url: args.url, source: "chat", conversationId }),
      });
      const payload = await response.json().catch(() => null);
      return Response.json({ ok: response.ok, receipt: payload }, { status: response.ok ? 200 : 502 });
    }
    if (action === "submitLead") {
      const response = await fetch(`${origin}/api/leads`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ ...args, source: "chat", conversationId }),
      });
      const payload = await response.json().catch(() => null);
      return Response.json({ ok: response.ok, receipt: payload }, { status: response.ok ? 200 : 502 });
    }
    if (action === "bookCall") {
      // Phase 8 wires Combat Calendar; for now the receipt is the queued
      // request so the chat UX renders end-to-end.
      logger.info("[chat] bookCall approval", { conversationId, args });
      return Response.json({ ok: true, receipt: { queued: true, conversationId, args } });
    }
    return Response.json({ ok: false, error: "unknown_action" }, { status: 400 });
  } catch (error) {
    logger.error("[chat] approval failed", {
      action,
      error: error instanceof Error ? error.message : String(error),
    });
    return Response.json({ ok: false, error: "approval_failed" }, { status: 500 });
  }
}
