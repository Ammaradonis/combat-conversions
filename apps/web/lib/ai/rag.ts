// Web-side wiring for the @cc/ai RAG runner. Owns the Drizzle UPSERT for each
// embedding kind so the @cc/ai package stays ORM-agnostic.

import { eq, sql } from "drizzle-orm";

import { db } from "@cc/db/client";
import {
  journalEmbeddings,
  pageEmbeddings,
  programmaticPageEmbeddings,
  projectEmbeddings,
} from "@cc/db/schema";
import {
  createOpenAIEmbeddingProvider,
  deterministicEmbeddingProvider,
  type EmbeddingProvider,
  type IngestRecord,
} from "@cc/ai/embeddings";
import {
  ingestRecord,
  type IngestKind,
  type IngestResult,
} from "@cc/ai/rag";

import { logger as appLogger } from "@/lib/logger";

let cachedProvider: EmbeddingProvider | null = null;

export function getEmbeddingProvider(): EmbeddingProvider {
  if (cachedProvider) return cachedProvider;
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    appLogger.warn("[rag] OPENAI_API_KEY not set; using deterministic provider (offline mode)");
    cachedProvider = deterministicEmbeddingProvider;
  } else {
    cachedProvider = createOpenAIEmbeddingProvider({ apiKey });
  }
  return cachedProvider;
}

function toVector(values: number[]): string {
  return `[${values.join(",")}]`;
}

async function deleteExisting(kind: IngestKind, recordId: string) {
  if (kind === "project") {
    await db.delete(projectEmbeddings).where(eq(projectEmbeddings.projectId, recordId));
    return;
  }
  if (kind === "journal") {
    await db.delete(journalEmbeddings).where(eq(journalEmbeddings.postId, recordId));
    return;
  }
  if (kind === "page") {
    await db.delete(pageEmbeddings).where(eq(pageEmbeddings.pageId, recordId));
    return;
  }
  if (kind === "programmatic") {
    await db.delete(programmaticPageEmbeddings).where(eq(programmaticPageEmbeddings.pageSlug, recordId));
    return;
  }
}

async function insertChunks(
  kind: IngestKind,
  recordId: string,
  locale: string,
  chunks: Array<{ text: string; embedding: number[] }>,
) {
  if (chunks.length === 0) return;
  if (kind === "project") {
    await db.insert(projectEmbeddings).values(
      chunks.map((chunk) => ({
        projectId: recordId,
        chunk: chunk.text,
        embedding: sql`${toVector(chunk.embedding)}::vector` as unknown as number[],
        locale,
      })),
    );
    return;
  }
  if (kind === "journal") {
    await db.insert(journalEmbeddings).values(
      chunks.map((chunk) => ({
        postId: recordId,
        chunk: chunk.text,
        embedding: sql`${toVector(chunk.embedding)}::vector` as unknown as number[],
        locale,
      })),
    );
    return;
  }
  if (kind === "page") {
    await db.insert(pageEmbeddings).values(
      chunks.map((chunk) => ({
        pageId: recordId,
        chunk: chunk.text,
        embedding: sql`${toVector(chunk.embedding)}::vector` as unknown as number[],
        locale,
      })),
    );
    return;
  }
  if (kind === "programmatic") {
    await db.insert(programmaticPageEmbeddings).values(
      chunks.map((chunk) => ({
        pageSlug: recordId,
        chunk: chunk.text,
        embedding: sql`${toVector(chunk.embedding)}::vector` as unknown as number[],
        locale,
      })),
    );
  }
}

export async function ingestForRag(
  record: IngestRecord,
  kind: IngestKind,
  locale = "en",
): Promise<IngestResult> {
  const provider = getEmbeddingProvider();
  return ingestRecord(record, kind, locale, {
    embed: provider,
    upsert: async ({ recordId, chunks }: { recordId: string; chunks: Array<{ text: string; embedding: number[] }> }) => {
      await deleteExisting(kind, recordId);
      await insertChunks(kind, recordId, locale, chunks);
    },
    logger: {
      info: (msg: string, meta?: Record<string, unknown>) => appLogger.info(`[rag] ${msg}`, meta ?? {}),
      warn: (msg: string, meta?: Record<string, unknown>) => appLogger.warn(`[rag] ${msg}`, meta ?? {}),
      error: (msg: string, meta?: Record<string, unknown>) => appLogger.error(`[rag] ${msg}`, meta ?? {}),
    },
  });
}

// Best-effort fire-and-forget wrapper used inside Payload hooks. The hook
// completes immediately; embedding work runs in the background so editor UX
// stays snappy. Errors are swallowed (logged) so a transient embedding error
// never blocks a content publish.
export function ingestForRagAsync(
  record: IngestRecord,
  kind: IngestKind,
  locale = "en",
) {
  void ingestForRag(record, kind, locale).catch((error) => {
    appLogger.error("[rag] ingest failed", {
      kind,
      recordId: record.id,
      error: error instanceof Error ? error.message : String(error),
    });
  });
}
