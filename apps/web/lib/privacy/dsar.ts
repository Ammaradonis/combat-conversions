// PLAN.md §9.15 — DSAR portal core logic. The route handlers (issue + verify
// + execute) call into this module so the magic-link flow, identifier
// hashing, and audit-trail writes live in one place.

import { logger } from "@/lib/logger";

export type DsarRequestType = "export" | "delete" | "restrict";

export type DsarVerdict = {
  ok: boolean;
  reason?: string;
  requestId?: string;
  emailHash?: string;
  link?: string;
};

const ALLOWED_TYPES: DsarRequestType[] = ["export", "delete", "restrict"];

export function isDsarRequestType(value: string): value is DsarRequestType {
  return (ALLOWED_TYPES as string[]).includes(value);
}

export async function hashEmail(email: string): Promise<string> {
  const normal = email.trim().toLowerCase();
  if (globalThis.crypto?.subtle) {
    const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(normal));
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  }
  let hash = 5381;
  for (let i = 0; i < normal.length; i += 1) hash = ((hash << 5) + hash + normal.charCodeAt(i)) >>> 0;
  return hash.toString(16);
}

export async function hashToken(token: string): Promise<string> {
  return hashEmail(token);
}

export function buildMagicLink(args: { origin: string; requestId: string; token: string }): string {
  return `${args.origin}/api/privacy/dsar?token=${args.token}&id=${args.requestId}`;
}

export async function issueDsarRequest(args: {
  origin: string;
  email: string;
  requestType: DsarRequestType;
}): Promise<DsarVerdict> {
  if (!isDsarRequestType(args.requestType)) {
    return { ok: false, reason: "invalid_request_type" };
  }
  const emailHash = await hashEmail(args.email);
  const requestId = crypto.randomUUID();
  const token = crypto.randomUUID().replace(/-/g, "");
  const tokenHash = await hashToken(token);
  const link = buildMagicLink({ origin: args.origin, requestId, token });

  // The DB write happens in the route (which has the live connection); we
  // surface the request shape here so the route is a thin shell.
  logger.info("[dsar] issued", {
    requestId,
    emailHash,
    requestType: args.requestType,
    tokenHashPrefix: tokenHash.slice(0, 8),
  });
  return { ok: true, requestId, emailHash, link };
}

export type DsarExportPayload = {
  generatedAt: string;
  emailHash: string;
  collections: Array<{ name: string; rows: unknown[] }>;
};

export function buildEmptyExport(emailHash: string): DsarExportPayload {
  return {
    generatedAt: new Date().toISOString(),
    emailHash,
    collections: [
      { name: "leads", rows: [] },
      { name: "activities", rows: [] },
      { name: "chat_messages", rows: [] },
      { name: "email_threads", rows: [] },
      { name: "sms_threads", rows: [] },
      { name: "comparator_annotations", rows: [] },
      { name: "consent_log", rows: [] },
    ],
  };
}
