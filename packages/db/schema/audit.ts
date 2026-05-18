// AI audit requests (PLAN.md §2.4 + §8.3).
//
// Each row carries a Lighthouse JSON blob (~50 KB) so we partition quarterly
// to keep hot-set sizes manageable.

import {
  boolean,
  index,
  jsonb,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

import { auditStatus } from "./enums";

export const auditRequests = pgTable(
  "audit_requests",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    url: text("url").notNull(),
    urlHash: text("url_hash").notNull(),
    email: text("email"),
    leadId: uuid("lead_id"),
    status: auditStatus("status").notNull().default("queued"),
    lighthouseJson: jsonb("lighthouse_json"),
    desktopScreenshotUrl: text("desktop_screenshot_url"),
    mobileScreenshotUrl: text("mobile_screenshot_url"),
    aiSummary: jsonb("ai_summary"),
    mockupImageUrl: text("mockup_image_url"),
    leadCaptured: boolean("lead_captured").notNull().default(false),
    error: text("error"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    completedAt: timestamp("completed_at", { withTimezone: true }),
  },
  (t) => ({
    urlHashIdx: index("idx_audit_url_hash").on(t.urlHash),
    statusIdx: index("idx_audit_status").on(t.status, t.createdAt),
    emailIdx: index("idx_audit_email").on(t.email),
  }),
);

export type AuditRequest = typeof auditRequests.$inferSelect;
export type NewAuditRequest = typeof auditRequests.$inferInsert;
