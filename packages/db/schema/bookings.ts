// Bookings + availability rules + overrides + audit trail.
//
// Concurrency is enforced at the Postgres layer with a GIST exclusion constraint
// added in the 0001 migration:
//
//   ALTER TABLE bookings ADD CONSTRAINT bookings_no_overlap
//     EXCLUDE USING gist (
//       provider_id WITH =,
//       event_type_id WITH =,
//       tstzrange(start_ts, end_ts, '[)') WITH &&
//     ) WHERE (status IN ('confirmed', 'pending', 'holding'));
//
// Drizzle does not yet have a first-class API for exclusion constraints, so we
// keep that constraint in a hand-edited SQL migration.

import { sql } from "drizzle-orm";
import {
  bigserial,
  boolean,
  index,
  integer,
  jsonb,
  pgTable,
  text,
  time,
  timestamp,
  unique,
  uuid,
} from "drizzle-orm/pg-core";

import { availabilityOverrideKind, bookingEventKind, bookingStatus, eventTypeKind } from "./enums";
import { providers } from "./providers";

type BookingAttendee = {
  name: string;
  email: string;
  phone?: string | null;
  timezone?: string | null;
  checkedIn?: boolean;
};

export const eventTypes = pgTable(
  "event_types",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    providerId: uuid("provider_id")
      .notNull()
      .references(() => providers.id, { onDelete: "cascade" }),
    slug: text("slug").notNull(),
    name: text("name").notNull(),
    description: text("description"),
    durationMinutes: integer("duration_minutes").notNull(),
    bufferBeforeMinutes: integer("buffer_before_minutes").notNull().default(0),
    bufferAfterMinutes: integer("buffer_after_minutes").notNull().default(0),
    minNoticeMinutes: integer("min_notice_minutes").notNull().default(60),
    maxFutureDays: integer("max_future_days").notNull().default(60),
    color: text("color").notNull().default("#1A57FF"),
    kind: eventTypeKind("kind").notNull().default("one_on_one"),
    maxAttendees: integer("max_attendees"),
    depositCents: integer("deposit_cents").notNull().default(0),
    isActive: boolean("is_active").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => ({
    uniqueSlug: unique("event_types_provider_slug").on(t.providerId, t.slug),
    providerIdx: index("idx_event_types_provider").on(t.providerId),
  }),
);

export const availabilityRules = pgTable(
  "availability_rules",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    providerId: uuid("provider_id")
      .notNull()
      .references(() => providers.id, { onDelete: "cascade" }),
    eventTypeId: uuid("event_type_id").references(() => eventTypes.id, {
      onDelete: "cascade",
    }),
    // 0 = Sunday … 6 = Saturday (matches `Date.prototype.getDay()`).
    dayOfWeek: integer("day_of_week").notNull(),
    startTime: time("start_time").notNull(),
    endTime: time("end_time").notNull(),
    timeZone: text("time_zone").notNull(),
    validFrom: timestamp("valid_from", { withTimezone: true, mode: "date" }),
    validUntil: timestamp("valid_until", { withTimezone: true, mode: "date" }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => ({
    providerIdx: index("idx_availability_rules_provider").on(t.providerId),
  }),
);

export const availabilityOverrides = pgTable(
  "availability_overrides",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    providerId: uuid("provider_id")
      .notNull()
      .references(() => providers.id, { onDelete: "cascade" }),
    eventTypeId: uuid("event_type_id").references(() => eventTypes.id, {
      onDelete: "cascade",
    }),
    startTs: timestamp("start_ts", { withTimezone: true }).notNull(),
    endTs: timestamp("end_ts", { withTimezone: true }).notNull(),
    kind: availabilityOverrideKind("kind").notNull(),
    reason: text("reason"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => ({
    rangeIdx: index("idx_overrides_range").on(t.providerId, t.startTs, t.endTs),
  }),
);

export const bookings = pgTable(
  "bookings",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    providerId: uuid("provider_id")
      .notNull()
      .references(() => providers.id, { onDelete: "restrict" }),
    eventTypeId: uuid("event_type_id")
      .notNull()
      .references(() => eventTypes.id, { onDelete: "restrict" }),
    customerName: text("customer_name").notNull(),
    customerEmail: text("customer_email").notNull(),
    customerPhone: text("customer_phone"),
    customerTimezone: text("customer_timezone").notNull(),
    publicToken: text("public_token").notNull().unique(),
    startTs: timestamp("start_ts", { withTimezone: true }).notNull(),
    endTs: timestamp("end_ts", { withTimezone: true }).notNull(),
    status: bookingStatus("status").notNull().default("confirmed"),
    holdExpiresAt: timestamp("hold_expires_at", { withTimezone: true }),
    attendees: jsonb("attendees").$type<BookingAttendee[]>().notNull().default(sql`'[]'::jsonb`),
    seriesId: uuid("series_id"),
    meta: jsonb("meta"),
    version: integer("version").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => ({
    providerTimeIdx: index("idx_bookings_provider_time").on(t.providerId, t.startTs),
    expiringHoldsIdx: index("idx_bookings_expiring_holds").on(t.holdExpiresAt),
    statusIdx: index("idx_bookings_status").on(t.status),
  }),
);

export const bookingAttendees = pgTable(
  "booking_attendees",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    bookingId: uuid("booking_id")
      .notNull()
      .references(() => bookings.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    email: text("email").notNull(),
    phone: text("phone"),
    timezone: text("timezone"),
    checkedIn: boolean("checked_in").notNull().default(false),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => ({
    bookingIdx: index("idx_booking_attendees_booking").on(t.bookingId),
    emailIdx: index("idx_booking_attendees_email").on(t.email),
  }),
);

export const recurringSeries = pgTable(
  "recurring_series",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    providerId: uuid("provider_id")
      .notNull()
      .references(() => providers.id, { onDelete: "cascade" }),
    eventTypeId: uuid("event_type_id")
      .notNull()
      .references(() => eventTypes.id, { onDelete: "cascade" }),
    rrule: text("rrule").notNull(),
    customerName: text("customer_name").notNull(),
    customerEmail: text("customer_email").notNull(),
    customerPhone: text("customer_phone"),
    timezone: text("timezone").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => ({
    providerIdx: index("idx_recurring_series_provider").on(t.providerId),
  }),
);

export const waitlistEntries = pgTable(
  "waitlist_entries",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    eventTypeId: uuid("event_type_id")
      .notNull()
      .references(() => eventTypes.id, { onDelete: "cascade" }),
    customerEmail: text("customer_email").notNull(),
    customerName: text("customer_name").notNull(),
    customerPhone: text("customer_phone"),
    preferredWindow: text("preferred_window"),
    position: integer("position").notNull(),
    claimToken: text("claim_token"),
    claimExpiresAt: timestamp("claim_expires_at", { withTimezone: true }),
    notifiedAt: timestamp("notified_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => ({
    eventTypePositionIdx: index("idx_waitlist_event_type_position").on(t.eventTypeId, t.position),
    claimTokenIdx: index("idx_waitlist_claim_token").on(t.claimToken),
  }),
);

export const bookingEvents = pgTable(
  "booking_events",
  {
    id: bigserial("id", { mode: "number" }).primaryKey(),
    bookingId: uuid("booking_id")
      .notNull()
      .references(() => bookings.id, { onDelete: "cascade" }),
    eventKind: bookingEventKind("event_kind").notNull(),
    oldStartTs: timestamp("old_start_ts", { withTimezone: true }),
    oldEndTs: timestamp("old_end_ts", { withTimezone: true }),
    newStartTs: timestamp("new_start_ts", { withTimezone: true }),
    newEndTs: timestamp("new_end_ts", { withTimezone: true }),
    reason: text("reason"),
    actorEmail: text("actor_email"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => ({
    bookingIdx: index("idx_booking_events_booking").on(t.bookingId),
    createdAtIdx: index("idx_booking_events_created").on(t.createdAt),
  }),
);

export type EventType = typeof eventTypes.$inferSelect;
export type AvailabilityRule = typeof availabilityRules.$inferSelect;
export type AvailabilityOverride = typeof availabilityOverrides.$inferSelect;
export type Booking = typeof bookings.$inferSelect;
export type NewBooking = typeof bookings.$inferInsert;
export type BookingAttendeeRow = typeof bookingAttendees.$inferSelect;
export type RecurringSeries = typeof recurringSeries.$inferSelect;
export type WaitlistEntry = typeof waitlistEntries.$inferSelect;
export type BookingEvent = typeof bookingEvents.$inferSelect;
