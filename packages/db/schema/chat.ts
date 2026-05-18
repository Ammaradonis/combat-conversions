// AI chat transcript storage.
//
// Runtime AI is implemented in Phase 8, but Phase 2 creates the append-only
// message table now so pg_partman partitioning can be enabled before traffic.

import { bigserial, index, jsonb, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";

import { chatInputModality, chatMessageRole } from "./enums";
import { leads } from "./crm";

export const chatMessages = pgTable(
  "chat_messages",
  {
    id: bigserial("id", { mode: "number" }).primaryKey(),
    conversationId: text("conversation_id").notNull(),
    leadId: uuid("lead_id").references(() => leads.id, { onDelete: "set null" }),
    role: chatMessageRole("role").notNull(),
    body: text("body").notNull(),
    inputModality: chatInputModality("input_modality").notNull().default("text"),
    metadata: jsonb("metadata"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => ({
    conversationIdx: index("idx_chat_messages_conversation").on(t.conversationId, t.createdAt),
    leadIdx: index("idx_chat_messages_lead").on(t.leadId, t.createdAt),
  }),
);

export type ChatMessage = typeof chatMessages.$inferSelect;
export type NewChatMessage = typeof chatMessages.$inferInsert;
