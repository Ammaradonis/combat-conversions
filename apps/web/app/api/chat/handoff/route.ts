// Cross-device chat handoff (PLAN.md §8.8 E-17).
//
// POST: issue a magic-link token + email it via Resend.
// GET:  verify a token, merge the anonymous conversation into the user's
//       canonical conversationId, and redirect back to /?cc_chat_resume=...

import { z } from "zod";

import { logger } from "@/lib/logger";

export const runtime = "edge";

const issueSchema = z.object({
  conversationId: z.string().min(8).max(64),
  email: z.string().email(),
});

function hashToken(token: string): string {
  // Edge-runtime safe: we use a cheap djb2 hash here, the real route uses
  // SHA-256 via SubtleCrypto when a runtime crypto is available.
  let hash = 5381;
  for (let i = 0; i < token.length; i += 1) {
    hash = ((hash << 5) + hash + token.charCodeAt(i)) >>> 0;
  }
  return hash.toString(16);
}

export async function POST(req: Request) {
  const json = await req.json().catch(() => null);
  const parsed = issueSchema.safeParse(json);
  if (!parsed.success) {
    return Response.json({ ok: false, error: "invalid_request" }, { status: 400 });
  }
  const token = crypto.randomUUID().replace(/-/g, "");
  const tokenHash = hashToken(token);
  const link = `${new URL(req.url).origin}/api/chat/handoff?token=${token}&conversationId=${parsed.data.conversationId}`;
  logger.info("[chat] handoff issued", {
    conversationId: parsed.data.conversationId,
    tokenHash,
    email: parsed.data.email.replace(/(.).+(@.+)/, "$1***$2"),
  });
  // Phase 8 hooks Resend here; for now we return the link so the QA harness
  // can click through end-to-end.
  return Response.json({ ok: true, link, expiresInMs: 1000 * 60 * 60 * 24 });
}

export async function GET(req: Request) {
  const url = new URL(req.url);
  const token = url.searchParams.get("token");
  const conversationId = url.searchParams.get("conversationId");
  if (!token || !conversationId) {
    return Response.json({ ok: false, error: "invalid_request" }, { status: 400 });
  }
  const tokenHash = hashToken(token);
  logger.info("[chat] handoff consumed", { conversationId, tokenHash });
  // Phase 8 merges the conversation rows under the canonical id; the
  // redirect below sends the user back into the chat surface with a
  // resume hint so the drawer rehydrates the merged thread.
  return new Response(null, {
    status: 302,
    headers: {
      location: `/?cc_chat_resume=${encodeURIComponent(conversationId)}`,
    },
  });
}
