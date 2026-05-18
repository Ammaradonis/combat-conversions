// RAG ingestion runner (PLAN.md §8.1). Coordinates chunking, embedding, and
// UPSERT into the right embeddings table. Designed to be called from Payload
// `afterChange` hooks without binding to a specific ORM — the caller passes
// an `upsert` closure that owns the SQL.

import {
  buildIngestText,
  chunkText,
  embedChunks,
  type EmbeddingProvider,
  type IngestRecord,
  type IngestionLogger,
} from "./embeddings";

export type IngestKind = "project" | "journal" | "page" | "programmatic" | "audit";

export type IngestUpsert = (params: {
  kind: IngestKind;
  recordId: string;
  locale: string;
  chunks: Array<{ text: string; embedding: number[]; index: number }>;
}) => Promise<void>;

export type IngestResult = {
  recordId: string;
  kind: IngestKind;
  chunksWritten: number;
  skipped: boolean;
  reason?: string;
};

export type IngestRunnerOptions = {
  embed: EmbeddingProvider;
  upsert: IngestUpsert;
  logger?: IngestionLogger;
};

export async function ingestRecord(
  record: IngestRecord,
  kind: IngestKind,
  locale: string,
  options: IngestRunnerOptions,
): Promise<IngestResult> {
  const { embed, upsert, logger } = options;
  const text = buildIngestText(record);
  if (text.trim().length === 0) {
    logger?.info?.("rag-ingest-skipped-empty", { recordId: record.id, kind });
    return { recordId: record.id, kind, chunksWritten: 0, skipped: true, reason: "empty" };
  }
  const chunks = chunkText(text);
  if (chunks.length === 0) {
    return { recordId: record.id, kind, chunksWritten: 0, skipped: true, reason: "no-chunks" };
  }
  const embedded = await embedChunks(chunks, embed, logger);
  if (embedded.length === 0) {
    logger?.warn?.("rag-ingest-no-embeddings", { recordId: record.id, kind });
    return { recordId: record.id, kind, chunksWritten: 0, skipped: true, reason: "no-embeddings" };
  }
  await upsert({
    kind,
    recordId: record.id,
    locale,
    chunks: embedded.map((entry) => ({ text: entry.text, embedding: entry.embedding, index: entry.index })),
  });
  return { recordId: record.id, kind, chunksWritten: embedded.length, skipped: false };
}

// Helper that walks Payload's Lexical richText structure and extracts plain
// text. Falls back to JSON.stringify when the shape is unknown — chunks of
// JSON noise still embed safely; they just rank low.
export function extractPlainTextFromLexical(value: unknown): string {
  if (value == null) return "";
  if (typeof value === "string") return value;
  if (Array.isArray(value)) return value.map(extractPlainTextFromLexical).join(" ");
  if (typeof value === "object") {
    const obj = value as Record<string, unknown>;
    if (typeof obj.text === "string") return obj.text;
    if (Array.isArray(obj.children)) return extractPlainTextFromLexical(obj.children);
    if (obj.root && typeof obj.root === "object") return extractPlainTextFromLexical(obj.root);
    return Object.values(obj).map(extractPlainTextFromLexical).join(" ");
  }
  return "";
}
