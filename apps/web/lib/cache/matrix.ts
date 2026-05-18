// PLAN.md §9.11 — Edge caching strategy matrix.
//
// Single source of truth for `Cache-Control` + surrogate-key tags. Each
// public-route handler / route-segment calls `cacheHeaders(route, tags)` and
// pipes the result into NextResponse / Response headers.

export type CacheKind =
  | "home"
  | "work-list"
  | "work-slug"
  | "service-niche"
  | "service-niche-city"
  | "journal-list"
  | "journal-slug"
  | "static-page"
  | "audit-result"
  | "booking-availability"
  | "og-image"
  | "search"
  | "no-cache";

export type CacheRecipe = {
  sMaxAge: number;
  staleWhileRevalidate: number;
  tags?: string[];
  privateCache?: boolean;
};

const RECIPES: Record<CacheKind, CacheRecipe> = {
  home: { sMaxAge: 60, staleWhileRevalidate: 86_400, tags: ["home", "projects-list"] },
  "work-list": { sMaxAge: 60, staleWhileRevalidate: 86_400, tags: ["projects-list"] },
  "work-slug": { sMaxAge: 300, staleWhileRevalidate: 86_400 },
  "service-niche": { sMaxAge: 600, staleWhileRevalidate: 604_800 },
  "service-niche-city": { sMaxAge: 1800, staleWhileRevalidate: 604_800 },
  "journal-list": { sMaxAge: 300, staleWhileRevalidate: 86_400, tags: ["journal-list"] },
  "journal-slug": { sMaxAge: 600, staleWhileRevalidate: 604_800 },
  "static-page": { sMaxAge: 1800, staleWhileRevalidate: 604_800, tags: ["static-pages"] },
  "audit-result": { sMaxAge: 30, staleWhileRevalidate: 300 },
  "booking-availability": { sMaxAge: 10, staleWhileRevalidate: 0, privateCache: true },
  "og-image": { sMaxAge: 2_592_000, staleWhileRevalidate: 2_592_000 },
  search: { sMaxAge: 60, staleWhileRevalidate: 600 },
  "no-cache": { sMaxAge: 0, staleWhileRevalidate: 0 },
};

export function buildCacheControl(kind: CacheKind): string {
  const recipe = RECIPES[kind];
  if (kind === "no-cache") return "no-store";
  const scope = recipe.privateCache ? "private" : "public";
  const parts = [scope, `s-maxage=${recipe.sMaxAge}`];
  if (recipe.staleWhileRevalidate > 0) parts.push(`stale-while-revalidate=${recipe.staleWhileRevalidate}`);
  return parts.join(", ");
}

export function buildCacheTag(kind: CacheKind, extra: string[] = []): string | null {
  const recipe = RECIPES[kind];
  const tags = [...(recipe.tags ?? []), ...extra];
  if (tags.length === 0) return null;
  return tags.join(",");
}

export function cacheHeaders(kind: CacheKind, extra: string[] = []): Record<string, string> {
  const headers: Record<string, string> = {
    "Cache-Control": buildCacheControl(kind),
  };
  const tag = buildCacheTag(kind, extra);
  if (tag) headers["Cache-Tag"] = tag;
  return headers;
}

export const CACHE_MATRIX = RECIPES;
