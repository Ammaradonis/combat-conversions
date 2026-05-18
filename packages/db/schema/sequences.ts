import {
  boolean,
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  unique,
  uuid,
} from "drizzle-orm/pg-core";

import { leads } from "./crm";
import {
  nextBestActionFeedbackDecision,
  nextBestActionKind,
  sequenceNodeKind,
  sequenceRunStatus,
} from "./enums";
import { users } from "./users";

const createdAt = () => timestamp("created_at", { withTimezone: true }).notNull().defaultNow();
const updatedAt = () => timestamp("updated_at", { withTimezone: true }).notNull().defaultNow();

export const emailTemplates = pgTable(
  "email_templates",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    slug: text("slug").notNull().unique(),
    name: text("name").notNull(),
    subject: text("subject").notNull(),
    previewText: text("preview_text"),
    bodyHtml: text("body_html").notNull(),
    bodyText: text("body_text").notNull(),
    variables: jsonb("variables").notNull().default([]),
    isActive: boolean("is_active").notNull().default(true),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => ({
    activeIdx: index("idx_email_templates_active").on(t.isActive, t.slug),
  }),
);

export const sequences = pgTable(
  "sequences",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    name: text("name").notNull(),
    description: text("description"),
    isActive: boolean("is_active").notNull().default(true),
    ownerId: uuid("owner_id").references(() => users.id, { onDelete: "set null" }),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => ({
    activeIdx: index("idx_sequences_active").on(t.isActive),
  }),
);

export const sequenceNodes = pgTable(
  "sequence_nodes",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    sequenceId: uuid("sequence_id")
      .notNull()
      .references(() => sequences.id, { onDelete: "cascade" }),
    kind: sequenceNodeKind("kind").notNull(),
    label: text("label"),
    config: jsonb("config").notNull().default({}),
    position: jsonb("position").notNull().default({ x: 0, y: 0 }),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => ({
    sequenceIdx: index("idx_sequence_nodes_sequence").on(t.sequenceId),
  }),
);

export const sequenceEdges = pgTable(
  "sequence_edges",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    sequenceId: uuid("sequence_id")
      .notNull()
      .references(() => sequences.id, { onDelete: "cascade" }),
    fromNodeId: uuid("from_node_id")
      .notNull()
      .references(() => sequenceNodes.id, { onDelete: "cascade" }),
    toNodeId: uuid("to_node_id")
      .notNull()
      .references(() => sequenceNodes.id, { onDelete: "cascade" }),
    branchLabel: text("branch_label"),
    createdAt: createdAt(),
  },
  (t) => ({
    sequenceIdx: index("idx_sequence_edges_sequence").on(t.sequenceId),
    edgeUnique: unique("sequence_edges_unique").on(t.sequenceId, t.fromNodeId, t.toNodeId, t.branchLabel),
  }),
);

export const sequenceRuns = pgTable(
  "sequence_runs",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    sequenceId: uuid("sequence_id")
      .notNull()
      .references(() => sequences.id, { onDelete: "cascade" }),
    leadId: uuid("lead_id")
      .notNull()
      .references(() => leads.id, { onDelete: "cascade" }),
    currentNodeId: uuid("current_node_id").references(() => sequenceNodes.id, {
      onDelete: "set null",
    }),
    status: sequenceRunStatus("status").notNull().default("running"),
    startedAt: timestamp("started_at", { withTimezone: true }).notNull().defaultNow(),
    lastStepAt: timestamp("last_step_at", { withTimezone: true }),
    error: text("error"),
  },
  (t) => ({
    leadIdx: index("idx_sequence_runs_lead").on(t.leadId, t.startedAt),
    activeIdx: index("idx_sequence_runs_active").on(t.sequenceId, t.status),
  }),
);

export const sequenceStepLogs = pgTable(
  "sequence_step_logs",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    runId: uuid("run_id")
      .notNull()
      .references(() => sequenceRuns.id, { onDelete: "cascade" }),
    nodeId: uuid("node_id")
      .notNull()
      .references(() => sequenceNodes.id, { onDelete: "cascade" }),
    attempt: integer("attempt").notNull().default(1),
    status: text("status").notNull(),
    output: jsonb("output"),
    error: text("error"),
    createdAt: createdAt(),
  },
  (t) => ({
    runIdx: index("idx_sequence_step_logs_run").on(t.runId, t.createdAt),
    idempotencyUnique: unique("sequence_step_logs_idempotency").on(t.runId, t.nodeId, t.attempt),
  }),
);

export const nextBestActionFeedback = pgTable(
  "nba_feedback",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    leadId: uuid("lead_id")
      .notNull()
      .references(() => leads.id, { onDelete: "cascade" }),
    action: nextBestActionKind("action").notNull(),
    decision: nextBestActionFeedbackDecision("decision").notNull(),
    suggestion: jsonb("suggestion").notNull(),
    reason: text("reason"),
    createdAt: createdAt(),
  },
  (t) => ({
    leadIdx: index("idx_nba_feedback_lead").on(t.leadId, t.createdAt),
  }),
);

export type EmailTemplate = typeof emailTemplates.$inferSelect;
export type Sequence = typeof sequences.$inferSelect;
export type SequenceNode = typeof sequenceNodes.$inferSelect;
export type SequenceEdge = typeof sequenceEdges.$inferSelect;
export type SequenceRun = typeof sequenceRuns.$inferSelect;
export type SequenceStepLog = typeof sequenceStepLogs.$inferSelect;
export type NextBestActionFeedback = typeof nextBestActionFeedback.$inferSelect;
