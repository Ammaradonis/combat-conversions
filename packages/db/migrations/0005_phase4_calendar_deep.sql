-- 0005 — Phase 4 Combat Calendar deep-booking tables.

ALTER TYPE "public"."booking_event_kind" ADD VALUE IF NOT EXISTS 'hold_created';
ALTER TYPE "public"."booking_event_kind" ADD VALUE IF NOT EXISTS 'hold_expired';

DO $$ BEGIN
  CREATE TYPE "public"."price_type" AS ENUM('one_time', 'recurring');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;--> statement-breakpoint

DO $$ BEGIN
  CREATE TYPE "public"."price_interval" AS ENUM('day', 'week', 'month', 'year');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;--> statement-breakpoint

DO $$ BEGIN
  CREATE TYPE "public"."payment_status" AS ENUM('pending', 'succeeded', 'failed', 'refunded');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;--> statement-breakpoint

DO $$ BEGIN
  CREATE TYPE "public"."subscription_status" AS ENUM('trialing', 'active', 'past_due', 'cancelled', 'unpaid');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;--> statement-breakpoint

ALTER TABLE "bookings" ADD COLUMN IF NOT EXISTS "attendees" jsonb DEFAULT '[]'::jsonb NOT NULL;--> statement-breakpoint
ALTER TABLE "bookings" ADD COLUMN IF NOT EXISTS "series_id" uuid;--> statement-breakpoint

CREATE TABLE IF NOT EXISTS "booking_attendees" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "booking_id" uuid NOT NULL REFERENCES "bookings"("id") ON DELETE cascade,
  "name" text NOT NULL,
  "email" text NOT NULL,
  "phone" text,
  "timezone" text,
  "checked_in" boolean DEFAULT false NOT NULL,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL
);--> statement-breakpoint

CREATE INDEX IF NOT EXISTS "idx_booking_attendees_booking" ON "booking_attendees" USING btree ("booking_id");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "idx_booking_attendees_email" ON "booking_attendees" USING btree ("email");--> statement-breakpoint

CREATE TABLE IF NOT EXISTS "recurring_series" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "provider_id" uuid NOT NULL REFERENCES "providers"("id") ON DELETE cascade,
  "event_type_id" uuid NOT NULL REFERENCES "event_types"("id") ON DELETE cascade,
  "rrule" text NOT NULL,
  "customer_name" text NOT NULL,
  "customer_email" text NOT NULL,
  "customer_phone" text,
  "timezone" text NOT NULL,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL,
  "updated_at" timestamp with time zone DEFAULT now() NOT NULL
);--> statement-breakpoint

CREATE INDEX IF NOT EXISTS "idx_recurring_series_provider" ON "recurring_series" USING btree ("provider_id");--> statement-breakpoint

CREATE TABLE IF NOT EXISTS "waitlist_entries" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "event_type_id" uuid NOT NULL REFERENCES "event_types"("id") ON DELETE cascade,
  "customer_email" text NOT NULL,
  "customer_name" text NOT NULL,
  "customer_phone" text,
  "preferred_window" text,
  "position" integer NOT NULL,
  "claim_token" text,
  "claim_expires_at" timestamp with time zone,
  "notified_at" timestamp with time zone,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL
);--> statement-breakpoint

CREATE INDEX IF NOT EXISTS "idx_waitlist_event_type_position" ON "waitlist_entries" USING btree ("event_type_id","position");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "idx_waitlist_claim_token" ON "waitlist_entries" USING btree ("claim_token");--> statement-breakpoint

CREATE TABLE IF NOT EXISTS "prices" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "stripe_price_id" text NOT NULL UNIQUE,
  "currency" text DEFAULT 'usd' NOT NULL,
  "amount" integer NOT NULL,
  "type" "price_type" NOT NULL,
  "interval" "price_interval",
  "created_at" timestamp with time zone DEFAULT now() NOT NULL,
  "updated_at" timestamp with time zone DEFAULT now() NOT NULL
);--> statement-breakpoint

CREATE TABLE IF NOT EXISTS "payments" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "lead_id" uuid REFERENCES "leads"("id") ON DELETE set null,
  "booking_id" uuid REFERENCES "bookings"("id") ON DELETE set null,
  "amount" integer NOT NULL,
  "currency" text DEFAULT 'usd' NOT NULL,
  "status" "payment_status" DEFAULT 'pending' NOT NULL,
  "stripe_charge_id" text,
  "stripe_intent_id" text,
  "captured_at" timestamp with time zone,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL,
  "updated_at" timestamp with time zone DEFAULT now() NOT NULL
);--> statement-breakpoint

CREATE INDEX IF NOT EXISTS "idx_payments_booking" ON "payments" USING btree ("booking_id");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "idx_payments_lead" ON "payments" USING btree ("lead_id");--> statement-breakpoint

CREATE TABLE IF NOT EXISTS "subscriptions" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "lead_id" uuid REFERENCES "leads"("id") ON DELETE set null,
  "stripe_subscription_id" text NOT NULL UNIQUE,
  "status" "subscription_status" NOT NULL,
  "current_period_end" timestamp with time zone,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL,
  "updated_at" timestamp with time zone DEFAULT now() NOT NULL
);--> statement-breakpoint

CREATE INDEX IF NOT EXISTS "idx_subscriptions_lead" ON "subscriptions" USING btree ("lead_id");--> statement-breakpoint

CREATE TABLE IF NOT EXISTS "invoices" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "lead_id" uuid REFERENCES "leads"("id") ON DELETE set null,
  "stripe_invoice_id" text NOT NULL UNIQUE,
  "amount_due" integer NOT NULL,
  "amount_paid" integer DEFAULT 0 NOT NULL,
  "currency" text DEFAULT 'usd' NOT NULL,
  "status" text NOT NULL,
  "hosted_invoice_url" text,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL
);--> statement-breakpoint

CREATE INDEX IF NOT EXISTS "idx_invoices_lead" ON "invoices" USING btree ("lead_id");--> statement-breakpoint

CREATE TABLE IF NOT EXISTS "processed_stripe_events" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "stripe_event_id" text NOT NULL,
  "event_type" text NOT NULL,
  "processed_at" timestamp with time zone DEFAULT now() NOT NULL,
  CONSTRAINT "processed_stripe_events_event_id" UNIQUE("stripe_event_id")
);
