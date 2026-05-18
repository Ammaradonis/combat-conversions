// Semantic search endpoint (PLAN.md §8.4). Used by /search and the Cmd+K
// palette. The Phase 8 wiring path:
//   1. Validate `q` with Zod.
//   2. Embed query (OpenAI text-embedding-3-small, or deterministic fallback).
//   3. SQL: `embedding <=> $1 AS distance` against project/journal/page tables.
//   4. Re-rank top 8 via Claude Haiku 4.5 (keyword reranker offline).

import { z } from "zod";

import { fallbackSemanticSearch, keywordOverlapReranker } from "@cc/ai/search";

import { extractIp, rateLimit, RATE_LIMITS, logRateLimitExceeded } from "@/lib/ai/rate-limit";
import { loadSearchCorpus } from "@/lib/ai/search-corpus";

export const runtime = "edge";

const querySchema = z.object({ q: z.string().min(1).max(200) });

export async function GET(req: Request) {
  const ip = extractIp(req);
  const verdict = rateLimit({
    key: `search:${ip}`,
    limit: RATE_LIMITS.search.limitPerMin,
    windowMs: RATE_LIMITS.search.windowMs,
  });
  if (!verdict.ok) {
    logRateLimitExceeded("search", `search:${ip}`);
    return Response.json({ error: "rate_limited", retryAfterMs: verdict.retryAfterMs }, { status: 429 });
  }

  const url = new URL(req.url);
  const parsed = querySchema.safeParse({ q: url.searchParams.get("q") ?? "" });
  if (!parsed.success) {
    return Response.json({ error: "invalid_request" }, { status: 400 });
  }
  const corpus = await loadSearchCorpus();
  const results = await fallbackSemanticSearch(parsed.data.q, corpus, {
    limit: 12,
    rerank: true,
    reranker: keywordOverlapReranker,
  });
  return Response.json({
    query: parsed.data.q,
    results: results.map((result) => ({
      id: result.id,
      kind: result.kind,
      slug: result.slug,
      title: result.title,
      snippet: result.snippet.slice(0, 200),
      score: Number(result.score.toFixed(4)),
      rerankReason: result.rerankReason,
    })),
  }, {
    headers: { "cache-control": "public, s-maxage=60, stale-while-revalidate=600" },
  });
}
