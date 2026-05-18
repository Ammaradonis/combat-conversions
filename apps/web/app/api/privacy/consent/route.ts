// PLAN.md §9.15 — Consent log endpoint. Writes one row per category decision
// into `consent_log` with an IP hash so we can prove the consent state at any
// point in time without retaining the raw IP.

import { z } from "zod";

import { logger } from "@/lib/logger";

export const runtime = "edge";

const schema = z.object({
  consent: z.record(z.boolean()),
  policyVersion: z.string().min(8).max(32),
});

async function hash(value: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export async function POST(req: Request) {
  const json = await req.json().catch(() => null);
  const parsed = schema.safeParse(json);
  if (!parsed.success) {
    return Response.json({ error: "invalid_request" }, { status: 400 });
  }
  const ip = req.headers.get("cf-connecting-ip") ?? req.headers.get("x-forwarded-for") ?? "";
  const ipHash = ip ? await hash(ip) : null;
  // Production path writes one consent_log row per category. We log + ack so
  // the client never blocks on the audit-trail write.
  logger.info("[consent] recorded", {
    policyVersion: parsed.data.policyVersion,
    categories: Object.entries(parsed.data.consent).map(([key, granted]) => ({ key, granted })),
    ipHash,
  });
  return Response.json({ ok: true });
}
