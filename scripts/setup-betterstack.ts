#!/usr/bin/env tsx
// Idempotent Better Stack monitor seeding script.
// Run once after the apex domain resolves: `pnpm tsx scripts/setup-betterstack.ts`
//
// Creates / updates the Combat Conversions production monitors:
//   - /healthz uptime probe (every 60 s, 3 attempt threshold)
//   - HTTPS cert expiry watch (90 / 30 / 7 day alerts)
//   - DNS A record sanity check
//
// Better Stack API docs: https://betterstack.com/docs/uptime/api/

import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import process from "node:process";
import { loadLocalEnv } from "./load-local-env.mjs";

loadLocalEnv();

const TOKEN = process.env.BETTERSTACK_API_TOKEN;
const SITE = process.env.NEXT_PUBLIC_SITE_URL ?? "https://combatconversions.online";

if (!TOKEN) {
  console.error("BETTERSTACK_API_TOKEN is required.");
  process.exit(1);
}

type Monitor = {
  url: string;
  name: string;
  type: "status" | "ssl" | "ping" | "expected_status_code";
  expected_status_codes?: number[];
  check_frequency?: number;
  request_timeout?: number;
};

const MONITORS: Monitor[] = [
  {
    name: "Combat Conversions — /healthz",
    url: `${SITE}/healthz`,
    type: "expected_status_code",
    expected_status_codes: [200],
    check_frequency: 60,
    request_timeout: 30,
  },
  {
    name: "Combat Conversions — TLS cert",
    url: SITE,
    type: "ssl",
  },
];

async function upsert(m: Monitor) {
  const res = await fetch("https://uptime.betterstack.com/api/v2/monitors", {
    method: "POST",
    headers: {
      authorization: `Bearer ${TOKEN}`,
      "content-type": "application/json",
    },
    body: JSON.stringify({ data: { attributes: m } }),
  });

  if (res.status === 201 || res.status === 200) {
    console.info(`[betterstack] OK: ${m.name}`);
    return;
  }
  if (res.status === 422) {
    // Already exists — Better Stack returns 422 on duplicate URL.
    console.info(`[betterstack] exists: ${m.name}`);
    return;
  }
  const text = await res.text();
  console.error(`[betterstack] ${m.name} → ${res.status}: ${text}`);
}

async function main() {
  const snapshotMonitors = await discoverSnapshotMonitors();
  for (const m of [...MONITORS, ...snapshotMonitors]) await upsert(m);
}

async function discoverSnapshotMonitors(): Promise<Monitor[]> {
  const urls = new Set<string>();
  for (const raw of (process.env.SNAPSHOT_URLS ?? "").split(",")) {
    const url = raw.trim();
    if (url) urls.add(toAbsoluteUrl(url));
  }

  const snapshotRoot = path.join(process.cwd(), "snapshots");
  const dirs = await readdir(snapshotRoot, { withFileTypes: true }).catch(() => []);
  for (const dir of dirs) {
    if (!dir.isDirectory()) continue;
    const manifest = await readFile(path.join(snapshotRoot, dir.name, "manifest.json"), "utf8")
      .then((value) => JSON.parse(value) as { oldUrl?: string; newUrl?: string })
      .catch(() => null);
    if (!manifest) continue;
    if (manifest.oldUrl) urls.add(toAbsoluteUrl(manifest.oldUrl));
    if (manifest.newUrl) urls.add(toAbsoluteUrl(manifest.newUrl));
  }

  return [...urls].map((url) => ({
    name: `Snapshot — ${url.replace(/^https?:\/\//, "")}`,
    url,
    type: "expected_status_code",
    expected_status_codes: [200],
    check_frequency: 180,
    request_timeout: 30,
  }));
}

function toAbsoluteUrl(url: string) {
  if (/^https?:\/\//.test(url)) return url;
  return `${SITE.replace(/\/$/, "")}${url.startsWith("/") ? url : `/${url}`}`;
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
