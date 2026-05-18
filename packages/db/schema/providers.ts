// Providers (resource owners). Phase 2: a single founder provider; Phase 12+
// could add team members. Distinct from Payload `users` (which only owns admin
// auth) — providers carry booking-relevant configuration (default tz, buffers,
// booking window).

import { boolean, integer, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";

export const providers = pgTable("providers", {
  id: uuid("id").primaryKey().defaultRandom(),
  slug: text("slug").notNull().unique(),
  displayName: text("display_name").notNull(),
  email: text("email").notNull(),
  phone: text("phone"),
  defaultTimeZone: text("default_time_zone").notNull().default("America/Los_Angeles"),
  bookingWindowDays: integer("booking_window_days").notNull().default(60),
  bufferBeforeMinutes: integer("buffer_before_minutes").notNull().default(0),
  bufferAfterMinutes: integer("buffer_after_minutes").notNull().default(15),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export type Provider = typeof providers.$inferSelect;
export type NewProvider = typeof providers.$inferInsert;
