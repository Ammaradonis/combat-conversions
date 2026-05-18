// E-26 — Lexical link suggester endpoint. Phase 7 stubs out the contract
// with deterministic keyword matching across the static content layer. Phase 8
// swaps this body for an embedding lookup against `project_embeddings`,
// `journal_embeddings`, and `programmatic_page_embeddings`, then re-ranks the
// top 20 with Claude Haiku 4.5. Same response shape either way.

import type { NextRequest } from "next/server";

import { DEMO_PROJECTS } from "@/lib/content/demo-projects";
import { JOURNAL_POSTS } from "@/lib/content/journal";
import { NICHES } from "@/lib/content/niches";

export const runtime = "edge";

type Suggestion = {
  id: string;
  targetSlug: string;
  targetTitle: string;
  targetKind: "project" | "journal" | "service" | "programmatic" | "page";
  suggestedAnchor: string;
  similarity: number;
  rationale?: string;
};

const STOPWORDS = new Set([
  "the", "and", "for", "with", "from", "this", "that", "your", "their", "have",
  "into", "about", "what", "when", "where", "which", "while", "after", "before",
]);

function tokenize(input: string): string[] {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, " ")
    .split(/\s+/)
    .filter((token) => token.length >= 3 && !STOPWORDS.has(token));
}

function score(query: string[], target: string): number {
  const targetTokens = new Set(tokenize(target));
  if (targetTokens.size === 0) return 0;
  let overlap = 0;
  for (const token of query) if (targetTokens.has(token)) overlap += 1;
  return overlap / Math.max(query.length, 1);
}

export async function POST(req: NextRequest) {
  const body = (await req.json().catch(() => null)) as { paragraph?: string } | null;
  const paragraph = body?.paragraph?.trim() ?? "";
  if (!paragraph) {
    return Response.json({ suggestions: [] satisfies Suggestion[] }, { status: 200 });
  }
  const query = tokenize(paragraph);

  const candidates: Suggestion[] = [
    ...DEMO_PROJECTS.map<Suggestion>((project) => ({
      id: `project:${project.slug}`,
      targetSlug: `/work/${project.slug}`,
      targetTitle: project.clientName,
      targetKind: "project",
      suggestedAnchor: `how we rebuilt ${project.clientName}`,
      similarity: score(query, [project.clientName, project.tagline, project.niche, project.clientLocation].join(" ")),
      rationale: project.tagline,
    })),
    ...JOURNAL_POSTS.map<Suggestion>((post) => ({
      id: `journal:${post.slug}`,
      targetSlug: `/journal/${post.slug}`,
      targetTitle: post.title,
      targetKind: "journal",
      suggestedAnchor: post.title.toLowerCase(),
      similarity: score(query, [post.title, post.excerpt, ...post.tags].join(" ")),
      rationale: post.excerpt,
    })),
    ...NICHES.map<Suggestion>((niche) => ({
      id: `service:${niche.slug}`,
      targetSlug: `/services/${niche.routeSegment}`,
      targetTitle: niche.title,
      targetKind: "service",
      suggestedAnchor: niche.title.toLowerCase(),
      similarity: score(query, [niche.title, niche.hero.headline, niche.hero.sub, niche.shortLabel].join(" ")),
      rationale: niche.hero.eyebrow,
    })),
  ];

  const top = candidates
    .filter((suggestion) => suggestion.similarity > 0)
    .sort((a, b) => b.similarity - a.similarity)
    .slice(0, 5);

  return Response.json({ suggestions: top });
}
