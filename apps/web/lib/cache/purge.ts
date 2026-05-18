// PLAN.md §9.11 — Surrogate-key purger. Production hits the Cloudflare API
// (Enterprise: `purge_by_tag`; otherwise via Workers Cache API + KV tag
// index). For Phase 9 we log the request so the contract is finalised and
// `revalidateTag()` is the local equivalent.

import { revalidateTag } from "next/cache";

import { logger } from "@/lib/logger";

export async function purgeByTag(tag: string): Promise<void> {
  try {
    revalidateTag(tag, "max");
  } catch (error) {
    logger.warn("[cache] revalidateTag failed (ignored)", {
      tag,
      error: error instanceof Error ? error.message : String(error),
    });
  }
  const token = process.env.CLOUDFLARE_API_TOKEN;
  const zone = process.env.CLOUDFLARE_ZONE_ID;
  if (!token || !zone) {
    logger.debug("[cache] cloudflare tag purge skipped (no token / zone)", { tag });
    return;
  }
  try {
    const response = await fetch(`https://api.cloudflare.com/client/v4/zones/${zone}/purge_cache`, {
      method: "POST",
      headers: { authorization: `Bearer ${token}`, "content-type": "application/json" },
      body: JSON.stringify({ tags: [tag] }),
    });
    if (!response.ok) {
      logger.warn("[cache] cloudflare purge non-OK", { tag, status: response.status });
    }
  } catch (error) {
    logger.warn("[cache] cloudflare purge error", { tag, error: error instanceof Error ? error.message : String(error) });
  }
}

export async function purgeMany(tags: string[]): Promise<void> {
  await Promise.all(tags.map((tag) => purgeByTag(tag)));
}
