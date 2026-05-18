// Centralized Drizzle clients.
//
// We expose two clients:
//   - `db`        — primary writer; uses the Neon HTTP driver. Edge-compatible.
//   - `dbReplica` — read-only replica for analytics dashboards & long queries.
//
// Picking the right client is enforced by an ESLint rule (Phase 2 §2.8): files
// under `app/(payload)/admin/reports/**` or `**/analytics/**` import from
// `dbReplica`; everything else uses `db`.

import { neon, neonConfig } from "@neondatabase/serverless";
import { drizzle as drizzleHttp } from "drizzle-orm/neon-http";

import * as schema from "./schema";

// Reuse fetch on the edge runtime.
neonConfig.fetchConnectionCache = true;

const primaryUrl = process.env.DATABASE_URL;
const replicaUrl = process.env.DATABASE_URL_REPLICA ?? primaryUrl;

if (!primaryUrl) {
  // We don't throw at import time — many build steps (drizzle-kit, lint)
  // import this file without a live URL. Fail loudly only when a query is run.
  console.warn("[db] DATABASE_URL not set. db client will throw on first query.");
}

function makeClient(url: string | undefined) {
  return drizzleHttp(neon(url ?? "postgresql://placeholder:placeholder@localhost/placeholder"), {
    schema,
  });
}

export const db = makeClient(primaryUrl);
export const dbReplica = makeClient(replicaUrl);

export type DB = typeof db;

// Tiny retry helper used by hot paths (booking writes, lead inserts).
export async function withRetry<T>(
  fn: () => Promise<T>,
  opts: { attempts?: number; baseDelayMs?: number } = {},
): Promise<T> {
  const attempts = opts.attempts ?? 3;
  const base = opts.baseDelayMs ?? 50;
  let lastErr: unknown;
  for (let i = 0; i < attempts; i++) {
    try {
      return await fn();
    } catch (err) {
      lastErr = err;
      const message = err instanceof Error ? err.message : String(err);
      const transient =
        message.includes("ECONNRESET") ||
        message.includes("Connection terminated") ||
        message.includes("fetch failed");
      if (!transient || i === attempts - 1) throw err;
      await new Promise((r) => setTimeout(r, base * Math.pow(4, i)));
    }
  }
  throw lastErr;
}

export { schema };
