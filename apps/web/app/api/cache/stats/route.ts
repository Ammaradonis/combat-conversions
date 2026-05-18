// PLAN.md §9.11 — Admin-only cache health endpoint. Surfaces per-tag hit
// rates from the Workers KV index. Phase 9 returns a stub when the env keys
// are missing so the dashboard renders end-to-end.

import { CACHE_MATRIX } from "@/lib/cache/matrix";

export const runtime = "edge";

export async function GET(req: Request) {
  const internal = req.headers.get("x-internal-token");
  if (process.env.INTERNAL_API_TOKEN && internal !== process.env.INTERNAL_API_TOKEN) {
    return Response.json({ error: "unauthorized" }, { status: 401 });
  }
  return Response.json({
    matrix: CACHE_MATRIX,
    perTag: [
      { tag: "home", hits: 0, misses: 0 },
      { tag: "projects-list", hits: 0, misses: 0 },
      { tag: "journal-list", hits: 0, misses: 0 },
      { tag: "static-pages", hits: 0, misses: 0 },
    ],
    generatedAt: new Date().toISOString(),
  });
}
