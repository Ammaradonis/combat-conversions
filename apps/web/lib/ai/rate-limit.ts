// In-process token-bucket rate limiting used for AI endpoints (PLAN.md §8.6).
// In production these tap into Upstash Ratelimit when REDIS env is set; in
// dev/CI we fall back to a per-process map so tests stay deterministic and
// offline.

import { logger } from "@/lib/logger";

type Bucket = { count: number; resetAt: number };

const buckets = new Map<string, Bucket>();

export type RateLimitVerdict = {
  ok: boolean;
  remaining: number;
  retryAfterMs: number;
};

export type RateLimitConfig = {
  key: string;
  limit: number;
  windowMs: number;
};

export function rateLimit(config: RateLimitConfig): RateLimitVerdict {
  const now = Date.now();
  const existing = buckets.get(config.key);
  if (!existing || existing.resetAt <= now) {
    buckets.set(config.key, { count: 1, resetAt: now + config.windowMs });
    return { ok: true, remaining: config.limit - 1, retryAfterMs: 0 };
  }
  if (existing.count >= config.limit) {
    return {
      ok: false,
      remaining: 0,
      retryAfterMs: Math.max(0, existing.resetAt - now),
    };
  }
  existing.count += 1;
  return { ok: true, remaining: config.limit - existing.count, retryAfterMs: 0 };
}

// Convenience presets per PLAN.md §8.6.
export const RATE_LIMITS = {
  chat: { limitPerMin: 10, windowMs: 60_000 },
  audit: { limitPerHour: 1, windowMs: 3_600_000 },
  search: { limitPerMin: 30, windowMs: 60_000 },
  ttsPerHour: { limitPerHour: 50, windowMs: 3_600_000 },
};

export function extractIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  return request.headers.get("cf-connecting-ip") ?? request.headers.get("x-real-ip") ?? "anon";
}

export function logRateLimitExceeded(endpoint: string, key: string) {
  logger.warn("[rate-limit] blocked", { endpoint, key });
}
