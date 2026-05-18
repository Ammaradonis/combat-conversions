import { describe, expect, it } from "vitest";

import { deterministicEmbeddingProvider, embedChunks } from "./embeddings";
import { fallbackSemanticSearch, keywordOverlapReranker } from "./search";

describe("fallbackSemanticSearch", () => {
  it("returns top matches by cosine similarity", async () => {
    const docs = ["alpha bjj academy", "krav maga school", "kids karate dojo"];
    const embedded = await embedChunks(docs, deterministicEmbeddingProvider);
    const corpus = embedded.map((entry, index) => ({
      id: `${index}`,
      kind: "project" as const,
      slug: `doc-${index}`,
      title: docs[index]!,
      snippet: docs[index]!,
      locale: "en",
      embedding: entry.embedding,
    }));
    const results = await fallbackSemanticSearch("krav maga school", corpus, { limit: 2 });
    expect(results).toHaveLength(2);
    expect(results[0]?.title).toBe("krav maga school");
  });

  it("applies the keyword reranker when requested", async () => {
    const docs = ["bjj intro funnel playbook", "muay thai gym hero"];
    const embedded = await embedChunks(docs, deterministicEmbeddingProvider);
    const corpus = embedded.map((entry, index) => ({
      id: `${index}`,
      kind: "journal" as const,
      slug: `doc-${index}`,
      title: docs[index]!,
      snippet: docs[index]!,
      locale: "en",
      embedding: entry.embedding,
    }));
    const results = await fallbackSemanticSearch("bjj intro funnel", corpus, {
      limit: 2,
      rerank: true,
      reranker: keywordOverlapReranker,
    });
    expect(results[0]?.title).toBe("bjj intro funnel playbook");
    expect(results[0]?.rerankReason).toMatch(/overlap/);
  });
});
