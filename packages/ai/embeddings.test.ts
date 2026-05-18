import { describe, expect, it } from "vitest";

import {
  EMBED_DIMENSIONS,
  buildIngestText,
  chunkText,
  cosineSimilarity,
  deterministicEmbeddingProvider,
  embedChunks,
} from "./embeddings";

describe("chunkText", () => {
  it("returns one chunk for short text", () => {
    expect(chunkText("Hello world")).toEqual(["Hello world"]);
  });

  it("splits long text on sentence boundaries with overlap", () => {
    const text = ("Sentence one is meaningful. ".repeat(40)).trim();
    const chunks = chunkText(text, { size: 200, overlap: 40 });
    expect(chunks.length).toBeGreaterThan(1);
    for (const chunk of chunks) {
      expect(chunk.length).toBeLessThanOrEqual(210);
    }
  });

  it("preserves leading and trailing content", () => {
    const text = `${"A".repeat(50)} STARTER ${"B".repeat(700)} CLOSER`;
    const chunks = chunkText(text, { size: 400, overlap: 60 });
    expect(chunks[0]).toContain("STARTER");
    expect(chunks.at(-1)).toContain("CLOSER");
  });
});

describe("embedChunks", () => {
  it("returns one embedding per chunk in input order", async () => {
    const chunks = ["alpha", "bravo", "charlie"];
    const result = await embedChunks(chunks, deterministicEmbeddingProvider);
    expect(result).toHaveLength(3);
    expect(result.map((entry) => entry.text)).toEqual(chunks);
    for (const entry of result) {
      expect(entry.embedding).toHaveLength(EMBED_DIMENSIONS);
    }
  });

  it("returns an empty array for empty input", async () => {
    const result = await embedChunks([], deterministicEmbeddingProvider);
    expect(result).toEqual([]);
  });
});

describe("buildIngestText", () => {
  it("joins title, summary, body, and metadata", () => {
    const text = buildIngestText({
      id: "1",
      kind: "project",
      title: "Encinitas BJJ",
      summary: "Trial booking fix",
      body: "Detailed case study body.",
      metadata: { niche: "bjj", location: "Encinitas, CA", tags: ["mobile", "speed"] },
    });
    expect(text).toContain("Encinitas BJJ");
    expect(text).toContain("Trial booking fix");
    expect(text).toContain("Detailed case study body.");
    expect(text).toContain("niche: bjj");
    expect(text).toContain("tags: mobile, speed");
  });
});

describe("cosineSimilarity", () => {
  it("returns 1 for identical vectors", () => {
    const v = [1, 2, 3];
    expect(cosineSimilarity(v, v)).toBeCloseTo(1, 5);
  });

  it("returns 0 for orthogonal vectors", () => {
    expect(cosineSimilarity([1, 0], [0, 1])).toBeCloseTo(0, 5);
  });

  it("returns 0 for zero magnitude inputs", () => {
    expect(cosineSimilarity([0, 0], [1, 1])).toBe(0);
  });
});
