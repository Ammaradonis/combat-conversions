// Semantic search helpers (PLAN.md §8.4). The package keeps these pure so
// they can be unit-tested without a DB or LLM. The web app wires them to
// pgvector and Claude Haiku 4.5 for the optional re-rank.

import { cosineSimilarity, deterministicEmbeddingProvider, type EmbeddingProvider } from "./embeddings";

export type SearchDocument = {
  id: string;
  kind: "project" | "journal" | "page" | "programmatic";
  slug: string;
  title: string;
  snippet: string;
  locale: string;
};

export type SearchResult = SearchDocument & {
  score: number;
  rerankReason?: string;
};

export type Reranker = (
  query: string,
  candidates: SearchResult[],
) => Promise<SearchResult[]>;

export type SearchOptions = {
  limit?: number;
  rerank?: boolean;
  reranker?: Reranker;
};

export async function fallbackSemanticSearch(
  query: string,
  corpus: Array<SearchDocument & { embedding: number[] }>,
  options: SearchOptions = {},
  embed: EmbeddingProvider = deterministicEmbeddingProvider,
): Promise<SearchResult[]> {
  const limit = options.limit ?? 8;
  const trimmed = query.trim();
  if (!trimmed) return [];
  const [queryEmbedding] = await embed([trimmed]);
  if (!queryEmbedding) return [];
  const scored: SearchResult[] = corpus.map((doc) => ({
    ...doc,
    score: cosineSimilarity(queryEmbedding, doc.embedding),
  }));
  scored.sort((a, b) => b.score - a.score);
  const top = scored.slice(0, limit);
  if (!options.rerank || !options.reranker) return top;
  return options.reranker(trimmed, top);
}

// Plain-text re-ranker used as the offline / no-key fallback. Pushes documents
// that contain literal query tokens higher; otherwise preserves order.
export const keywordOverlapReranker: Reranker = async (query, candidates) => {
  const tokens = query
    .toLowerCase()
    .split(/\s+/)
    .filter((token) => token.length >= 3);
  return candidates
    .map((candidate) => {
      const haystack = `${candidate.title} ${candidate.snippet}`.toLowerCase();
      const overlap = tokens.reduce((acc, token) => acc + (haystack.includes(token) ? 1 : 0), 0);
      const boosted = candidate.score + overlap * 0.02;
      const next: SearchResult = { ...candidate, score: boosted };
      if (overlap > 0) next.rerankReason = `keyword overlap: ${overlap}`;
      return next;
    })
    .sort((a, b) => b.score - a.score);
};
