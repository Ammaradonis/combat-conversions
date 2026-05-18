// RAG ingestion (PLAN.md §8.1). 800-char chunks with overlap, embedded via
// OpenAI text-embedding-3-small (1536 dims), UPSERTed into the appropriate
// embeddings table. Provider call is abstracted so tests can pass a fake.

import { z } from "zod";

export const EMBED_DIMENSIONS = 1536;
export const CHUNK_SIZE = 800;
export const CHUNK_OVERLAP = 120;
export const MAX_BATCH = 32;

export const embeddingVectorSchema = z.array(z.number()).length(EMBED_DIMENSIONS);

export type EmbeddedChunk = {
  index: number;
  text: string;
  embedding: number[];
};

export type EmbeddingProvider = (texts: string[]) => Promise<number[][]>;

export type IngestionLogger = {
  info?: (message: string, meta?: Record<string, unknown>) => void;
  warn?: (message: string, meta?: Record<string, unknown>) => void;
  error?: (message: string, meta?: Record<string, unknown>) => void;
};

export type ChunkOptions = {
  size?: number;
  overlap?: number;
};

export function chunkText(input: string, options: ChunkOptions = {}): string[] {
  const size = options.size ?? CHUNK_SIZE;
  const overlap = options.overlap ?? CHUNK_OVERLAP;
  const text = normaliseWhitespace(input);
  if (text.length === 0) return [];
  if (text.length <= size) return [text];

  const chunks: string[] = [];
  let cursor = 0;
  while (cursor < text.length) {
    const end = Math.min(cursor + size, text.length);
    let chunk = text.slice(cursor, end);
    if (end < text.length) {
      const breakAt = findSentenceBreak(chunk, Math.max(size - 200, 0));
      if (breakAt > 0) {
        chunk = chunk.slice(0, breakAt + 1);
      }
    }
    chunks.push(chunk.trim());
    if (end >= text.length) break;
    cursor += Math.max(chunk.length - overlap, 1);
  }
  return chunks.filter((entry) => entry.length > 0);
}

function findSentenceBreak(chunk: string, after: number): number {
  for (let i = chunk.length - 1; i >= after; i -= 1) {
    const char = chunk[i];
    if (char === "." || char === "!" || char === "?" || char === "\n") return i;
  }
  return -1;
}

function normaliseWhitespace(input: string): string {
  return input.replace(/\s+/g, " ").trim();
}

export async function embedChunks(
  chunks: string[],
  provider: EmbeddingProvider,
  logger: IngestionLogger = {},
): Promise<EmbeddedChunk[]> {
  if (chunks.length === 0) return [];
  const batches: string[][] = [];
  for (let i = 0; i < chunks.length; i += MAX_BATCH) {
    batches.push(chunks.slice(i, i + MAX_BATCH));
  }
  const results: EmbeddedChunk[] = [];
  let cursor = 0;
  for (const batch of batches) {
    const vectors = await provider(batch);
    if (vectors.length !== batch.length) {
      logger.warn?.("embedding-batch-mismatch", { expected: batch.length, got: vectors.length });
    }
    batch.forEach((text, index) => {
      const embedding = vectors[index];
      if (!embedding) return;
      const parsed = embeddingVectorSchema.safeParse(embedding);
      if (!parsed.success) {
        logger.warn?.("embedding-vector-invalid", { chunkIndex: cursor + index });
        return;
      }
      results.push({ index: cursor + index, text, embedding });
    });
    cursor += batch.length;
  }
  return results;
}

export type IngestRecord = {
  id: string;
  kind: "project" | "journal" | "page" | "programmatic" | "audit";
  title: string;
  summary?: string | null;
  body: string;
  metadata?: Record<string, unknown>;
};

export function buildIngestText(record: IngestRecord): string {
  const parts: string[] = [];
  parts.push(record.title);
  if (record.summary) parts.push(record.summary);
  parts.push(record.body);
  if (record.metadata?.tags && Array.isArray(record.metadata.tags)) {
    parts.push(`tags: ${(record.metadata.tags as unknown[]).join(", ")}`);
  }
  if (record.metadata?.niche) parts.push(`niche: ${String(record.metadata.niche)}`);
  if (record.metadata?.location) parts.push(`location: ${String(record.metadata.location)}`);
  return parts.filter(Boolean).join("\n\n");
}

export type OpenAIEmbeddingResponse = {
  data: Array<{ embedding: number[] }>;
};

export function createOpenAIEmbeddingProvider(options: {
  apiKey: string;
  model?: string;
  fetchImpl?: typeof fetch;
  baseUrl?: string;
}): EmbeddingProvider {
  const model = options.model ?? "text-embedding-3-small";
  const fetchImpl = options.fetchImpl ?? fetch;
  const baseUrl = options.baseUrl ?? "https://api.openai.com/v1";
  return async (texts) => {
    const response = await fetchImpl(`${baseUrl}/embeddings`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        authorization: `Bearer ${options.apiKey}`,
      },
      body: JSON.stringify({ model, input: texts }),
    });
    if (!response.ok) {
      const message = await response.text().catch(() => response.statusText);
      throw new Error(`OpenAI embeddings failed (${response.status}): ${message}`);
    }
    const data = (await response.json()) as OpenAIEmbeddingResponse;
    return data.data.map((entry) => entry.embedding);
  };
}

// Deterministic provider used in tests + as a CI fallback when no API key is
// present. Produces a stable pseudo-random vector seeded by the input text so
// regression tests across PRs stay reproducible.
export const deterministicEmbeddingProvider: EmbeddingProvider = async (texts) =>
  texts.map((text) => seedVector(text));

function seedVector(text: string): number[] {
  let seed = 2166136261 >>> 0;
  for (let i = 0; i < text.length; i += 1) {
    seed ^= text.charCodeAt(i);
    seed = Math.imul(seed, 16777619);
  }
  const out = new Array<number>(EMBED_DIMENSIONS);
  let cursor = seed >>> 0;
  for (let i = 0; i < EMBED_DIMENSIONS; i += 1) {
    cursor = (Math.imul(cursor, 1664525) + 1013904223) >>> 0;
    out[i] = ((cursor & 0xffff) / 0xffff) * 2 - 1;
  }
  return out;
}

export function cosineSimilarity(a: number[], b: number[]): number {
  if (a.length !== b.length) throw new Error("cosineSimilarity: length mismatch");
  let dot = 0;
  let magA = 0;
  let magB = 0;
  for (let i = 0; i < a.length; i += 1) {
    const ai = a[i] ?? 0;
    const bi = b[i] ?? 0;
    dot += ai * bi;
    magA += ai * ai;
    magB += bi * bi;
  }
  const denom = Math.sqrt(magA) * Math.sqrt(magB);
  return denom === 0 ? 0 : dot / denom;
}
