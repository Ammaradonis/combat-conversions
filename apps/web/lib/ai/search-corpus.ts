// Search corpus loader (PLAN.md §8.4). Builds the in-memory corpus used as a
// fallback when pgvector is unavailable, so /api/search and the Cmd+K palette
// return results in dev/CI. Production swaps the body for a Drizzle pgvector
// `embedding <=> $1 AS distance` query.

import { deterministicEmbeddingProvider, embedChunks, type SearchDocument } from "@cc/ai";

import { CITIES } from "@/lib/content/cities";
import { DEMO_PROJECTS } from "@/lib/content/demo-projects";
import { JOURNAL_POSTS } from "@/lib/content/journal";
import { NICHES } from "@/lib/content/niches";

export type EmbeddedSearchDocument = SearchDocument & { embedding: number[] };

let cached: EmbeddedSearchDocument[] | null = null;

export async function loadSearchCorpus(): Promise<EmbeddedSearchDocument[]> {
  if (cached) return cached;
  const docs: SearchDocument[] = [
    ...DEMO_PROJECTS.map((project) => ({
      id: `project:${project.slug}`,
      kind: "project" as const,
      slug: `/work/${project.slug}`,
      title: project.clientName,
      snippet: `${project.tagline} ${project.summary}`,
      locale: "en",
    })),
    ...JOURNAL_POSTS.map((post) => ({
      id: `journal:${post.slug}`,
      kind: "journal" as const,
      slug: `/journal/${post.slug}`,
      title: post.title,
      snippet: `${post.excerpt} ${post.tags.join(" ")}`,
      locale: "en",
    })),
    ...NICHES.map((niche) => ({
      id: `service:${niche.slug}`,
      kind: "page" as const,
      slug: `/services/${niche.routeSegment}`,
      title: niche.title,
      snippet: `${niche.hero.headline} ${niche.hero.sub}`,
      locale: "en",
    })),
    ...CITIES.map((city) => ({
      id: `location:${city.slug}`,
      kind: "page" as const,
      slug: `/locations/${city.slug}`,
      title: `${city.name}, ${city.region}`,
      snippet: city.blurb,
      locale: "en",
    })),
  ];
  const embedded = await embedChunks(
    docs.map((doc) => `${doc.title}\n${doc.snippet}`),
    deterministicEmbeddingProvider,
  );
  cached = docs.map((doc, index) => ({
    ...doc,
    embedding: embedded[index]?.embedding ?? new Array(1536).fill(0),
  }));
  return cached;
}
