// Payload auth users. Payload owns authentication, but Drizzle still declares
// the table so database migrations stay in one shared history.

import { index, integer, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";

import { userRole } from "./enums";

export const users = pgTable(
  "users",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    email: text("email").notNull().unique(),
    resetPasswordToken: text("reset_password_token"),
    resetPasswordExpiration: timestamp("reset_password_expiration", { withTimezone: true }),
    salt: text("salt"),
    hash: text("hash"),
    loginAttempts: integer("login_attempts").notNull().default(0),
    lockUntil: timestamp("lock_until", { withTimezone: true }),
    name: text("name"),
    role: userRole("role").notNull().default("admin"),
    timeZone: text("time_zone").notNull().default("America/Los_Angeles"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => ({
    emailIdx: index("idx_users_email").on(t.email),
    roleIdx: index("idx_users_role").on(t.role),
  }),
);

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
