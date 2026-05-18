// Light analytics rollup table — most product analytics live in PostHog.
// This table holds aggregated views per project for the admin dashboard so
// we don't have to round-trip to PostHog on every render.

import { bigserial, index, jsonb, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";

export const analyticsEvents = pgTable(
  "analytics_events",
  {
    id: bigserial("id", { mode: "number" }).primaryKey(),
    projectId: uuid("project_id"),
    sessionId: text("session_id").notNull(),
    eventType: text("event_type").notNull(),
    meta: jsonb("meta"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => ({
    projectIdx: index("idx_analytics_project").on(t.projectId, t.createdAt),
    typeIdx: index("idx_analytics_type").on(t.eventType, t.createdAt),
  }),
);

export type AnalyticsEvent = typeof analyticsEvents.$inferSelect;
