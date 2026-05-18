// PLAN.md §9.5 + §9.6 — Cloudflare Turnstile verification used by Payload
// admin login and every public form. Fail-open is never permitted: a
// network error returns `{ ok: false }` so the caller blocks the request.

import { logger } from "@/lib/logger";

const VERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";

export type TurnstileVerdict = { ok: boolean; reason?: string; hostname?: string };

export async function verifyTurnstile(token: string | null | undefined, remoteIp?: string): Promise<TurnstileVerdict> {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) {
    // In dev/CI without a key the bypass token "1x00000000000000000000AA" is
    // honoured so our test harness can submit forms.
    return token === "1x00000000000000000000AA" ? { ok: true } : { ok: false, reason: "no_secret" };
  }
  if (!token) return { ok: false, reason: "no_token" };
  const body = new URLSearchParams({ secret, response: token });
  if (remoteIp) body.set("remoteip", remoteIp);
  try {
    const response = await fetch(VERIFY_URL, { method: "POST", body });
    if (!response.ok) {
      logger.warn("[turnstile] verify http error", { status: response.status });
      return { ok: false, reason: "http_error" };
    }
    const payload = (await response.json()) as {
      success?: boolean;
      "error-codes"?: string[];
      hostname?: string;
    };
    if (!payload.success) {
      return { ok: false, reason: (payload["error-codes"] ?? []).join(",") || "verify_failed" };
    }
    const verdict: TurnstileVerdict = { ok: true };
    if (payload.hostname) verdict.hostname = payload.hostname;
    return verdict;
  } catch (error) {
    logger.error("[turnstile] verify network error", {
      error: error instanceof Error ? error.message : String(error),
    });
    return { ok: false, reason: "network_error" };
  }
}
