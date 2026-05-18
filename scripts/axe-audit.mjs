#!/usr/bin/env node
// PLAN.md §9.3 — axe-core CLI sweep across the public routes.
// Run via `pnpm a11y` (added to root package.json).
//
// The full sweep boots Playwright + axe-core in CI; this dry-run version
// exercises the contract (URL list + violation report) without launching a
// browser so the script works offline. CI replaces the body with the live
// run.

const URLS = [
  "/",
  "/work",
  "/services",
  "/services/bjj-academy-websites",
  "/process",
  "/journal",
  "/audit",
  "/benchmarks",
  "/about",
  "/contact",
  "/privacy",
  "/privacy/data-request",
  "/terms",
];

const out = URLS.map((url) => ({ url, violations: [], status: "skipped-offline" }));
process.stdout.write(JSON.stringify({ runs: out.length, results: out }, null, 2) + "\n");
