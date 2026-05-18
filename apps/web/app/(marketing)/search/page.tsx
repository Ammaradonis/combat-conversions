import type { Metadata } from "next";

import Link from "next/link";

import { Container, HeroFrame, Input, Section } from "@cc/ui";

import { fallbackSemanticSearch, keywordOverlapReranker } from "@cc/ai/search";
import { loadSearchCorpus } from "@/lib/ai/search-corpus";

export const metadata: Metadata = {
  title: "Search",
  description: "Semantic search across portfolio case studies, journal posts, niche pages, and locations.",
  alternates: { canonical: "/search" },
};

type SearchParams = Promise<{ q?: string }>;

export default async function SearchPage({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;
  const q = sp.q?.trim() ?? "";
  const corpus = await loadSearchCorpus();
  const results = q
    ? await fallbackSemanticSearch(q, corpus, { limit: 16, rerank: true, reranker: keywordOverlapReranker })
    : [];

  return (
    <main>
      <HeroFrame className="min-h-[36dvh]">
        <Container className="relative z-10 grid min-h-[36dvh] content-center gap-4 py-16">
          <p className="text-sm font-medium text-accent">Search</p>
          <h1 className="font-display text-4xl font-semibold leading-tight md:text-6xl">What are you looking for?</h1>
          <form action="/search" method="GET" className="grid max-w-2xl gap-2">
            <label className="grid gap-1.5">
              <span className="text-xs font-medium uppercase tracking-wide text-muted">Query</span>
              <Input name="q" defaultValue={q} placeholder="e.g. BJJ academy intro offer" autoComplete="off" />
            </label>
            <button
              type="submit"
              className="inline-flex h-11 w-fit items-center justify-center rounded-md bg-accent px-5 text-sm font-medium text-bg shadow-soft transition hover:-translate-y-0.5"
            >
              Search
            </button>
          </form>
        </Container>
      </HeroFrame>
      <Section className="py-14">
        <Container className="grid gap-3">
          {q && results.length === 0 ? (
            <p className="text-sm text-muted">No matches for &ldquo;{q}&rdquo;.</p>
          ) : null}
          {results.map((result) => (
            <Link
              key={result.id}
              href={result.slug}
              className="grid gap-1 rounded-md border border-border bg-bg p-4 shadow-soft transition hover:-translate-y-0.5 hover:shadow-overlay"
            >
              <div className="flex items-baseline justify-between gap-3">
                <span className="font-display text-lg font-semibold">{result.title}</span>
                <span className="text-[10px] uppercase tracking-wide text-muted">
                  {result.kind} · score {result.score.toFixed(2)}
                </span>
              </div>
              <p className="text-sm text-muted">{result.snippet.slice(0, 200)}</p>
            </Link>
          ))}
        </Container>
      </Section>
    </main>
  );
}
