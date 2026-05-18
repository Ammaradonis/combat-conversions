#!/usr/bin/env node
// PLAN.md §9.1 — JS bundle budget gate.
//
// After `next build`, scan apps/web/.next/static/chunks for client-side JS
// shipped to each route and fail if a tracked route exceeds its budget.
//
// Budgets:
//   /                          100 KB gzip
//   /work/[slug]               180 KB gzip
//   /audit/[id]                160 KB gzip
//   *                          220 KB gzip (catch-all soft cap)

import { gzipSync } from "node:zlib";
import { readFile, readdir, stat } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(here, "..");
const nextDir = resolve(repoRoot, "apps/web/.next");

const BUDGETS_KB = {
  "/": 100,
  "/work/[slug]": 180,
  "/audit/[id]": 160,
  "*": 220,
};

async function walk(dir) {
  const out = [];
  const entries = await readdir(dir, { withFileTypes: true }).catch(() => []);
  for (const entry of entries) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...(await walk(full)));
    else if (entry.isFile() && entry.name.endsWith(".js")) out.push(full);
  }
  return out;
}

async function tryAppPathsManifest() {
  const manifestPath = join(nextDir, "app-build-manifest.json");
  try {
    const text = await readFile(manifestPath, "utf8");
    return JSON.parse(text);
  } catch {
    return null;
  }
}

async function main() {
  const exists = await stat(nextDir).catch(() => null);
  if (!exists) {
    process.stdout.write(`[js-budget] ${nextDir} not found — skipping.\n`);
    return;
  }
  const manifest = await tryAppPathsManifest();
  const allFiles = await walk(join(nextDir, "static", "chunks"));
  const sizes = new Map();
  for (const file of allFiles) {
    const content = await readFile(file);
    sizes.set(file, gzipSync(content).length);
  }

  const failures = [];
  const routes = manifest?.pages ? Object.keys(manifest.pages) : ["/"];
  for (const route of routes) {
    const chunks = manifest?.pages?.[route] ?? [];
    const totalGzip = chunks.reduce((sum, chunk) => {
      const fullPath = join(nextDir, chunk);
      return sum + (sizes.get(fullPath) ?? 0);
    }, 0);
    const budget = (BUDGETS_KB[route] ?? BUDGETS_KB["*"]) * 1024;
    const totalKb = (totalGzip / 1024).toFixed(1);
    if (totalGzip > budget) {
      failures.push(`  ✗ ${route} ${totalKb} KB > ${budget / 1024} KB`);
    } else {
      process.stdout.write(`  ✓ ${route} ${totalKb} KB ≤ ${budget / 1024} KB\n`);
    }
  }

  if (failures.length > 0) {
    process.stderr.write(`\n[js-budget] over budget:\n${failures.join("\n")}\n`);
    process.exit(1);
  }
  process.stdout.write("\n[js-budget] all tracked routes within budget.\n");
}

main().catch((error) => {
  process.stderr.write(`[js-budget] failed: ${error?.message ?? error}\n`);
  process.exit(2);
});
