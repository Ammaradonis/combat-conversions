// pgvector embeddings for semantic search (Phase 8 §8.1 + §8.4).
//
// HNSW indexes are added in the corresponding migration file (raw SQL until
// the drizzle-orm version we pin exposes `.using('hnsw', ...)` officially).

import { bigserial, index, pgTable, text, timestamp, uuid, vector } from "drizzle-orm/pg-core";

import { journalPosts, pages, projects } from "./projects";

const createdAt = () =>
  timestamp("created_at", { withTimezone: true }).notNull().defaultNow();

export const projectEmbeddings = pgTable(
  "project_embeddings",
  {
    id: bigserial("id", { mode: "number" }).primaryKey(),
    projectId: uuid("project_id")
      .notNull()
      .references(() => projects.id, { onDelete: "cascade" }),
    chunk: text("chunk").notNull(),
    embedding: vector("embedding", { dimensions: 1536 }).notNull(),
    locale: text("locale").notNull().default("en"),
    createdAt: createdAt(),
  },
  (t) => ({
    projectIdx: index("idx_project_embeddings_project").on(t.projectId),
  }),
);

export const journalEmbeddings = pgTable(
  "journal_embeddings",
  {
    id: bigserial("id", { mode: "number" }).primaryKey(),
    postId: uuid("post_id")
      .notNull()
      .references(() => journalPosts.id, { onDelete: "cascade" }),
    chunk: text("chunk").notNull(),
    embedding: vector("embedding", { dimensions: 1536 }).notNull(),
    locale: text("locale").notNull().default("en"),
    createdAt: createdAt(),
  },
  (t) => ({
    postIdx: index("idx_journal_embeddings_post").on(t.postId),
  }),
);

export const pageEmbeddings = pgTable(
  "page_embeddings",
  {
    id: bigserial("id", { mode: "number" }).primaryKey(),
    pageId: uuid("page_id")
      .notNull()
      .references(() => pages.id, { onDelete: "cascade" }),
    chunk: text("chunk").notNull(),
    embedding: vector("embedding", { dimensions: 1536 }).notNull(),
    locale: text("locale").notNull().default("en"),
    createdAt: createdAt(),
  },
  (t) => ({
    pageIdx: index("idx_page_embeddings_page").on(t.pageId),
  }),
);

export const programmaticPageEmbeddings = pgTable(
  "programmatic_page_embeddings",
  {
    id: bigserial("id", { mode: "number" }).primaryKey(),
    pageSlug: text("page_slug").notNull(),
    chunk: text("chunk").notNull(),
    embedding: vector("embedding", { dimensions: 1536 }).notNull(),
    locale: text("locale").notNull().default("en"),
    createdAt: createdAt(),
  },
  (t) => ({
    slugIdx: index("idx_programmatic_page_embeddings_slug").on(t.pageSlug),
  }),
);

export type ProjectEmbedding = typeof projectEmbeddings.$inferSelect;
export type JournalEmbedding = typeof journalEmbeddings.$inferSelect;
export type PageEmbedding = typeof pageEmbeddings.$inferSelect;
export type ProgrammaticPageEmbedding = typeof programmaticPageEmbeddings.$inferSelect;
