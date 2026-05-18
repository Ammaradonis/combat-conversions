// Wraps drizzle-kit migrate with the lock-timeout boilerplate from PLAN.md §2.10.
// Phase 1: validates env + delegates to drizzle-kit. Phase 2 layers shadow-DB
// playback and Squawk linting in front of this entry point.

import { spawn } from "node:child_process";
import { exit } from "node:process";
// @ts-expect-error root helper is ESM JavaScript.
import { loadLocalEnv } from "../../../scripts/load-local-env.mjs";

loadLocalEnv();

const url = process.env.DATABASE_URL;
if (!url) {
  console.error("[migrate] DATABASE_URL is required.");
  exit(1);
}

console.info("[migrate] running drizzle-kit migrate against", maskUrl(url));

const child = spawn("pnpm", ["exec", "drizzle-kit", "migrate", "--config=drizzle.config.ts"], {
  stdio: "inherit",
  env: process.env,
  shell: process.platform === "win32",
});

child.on("exit", (code) => {
  if (code !== 0) {
    console.error("[migrate] drizzle-kit exited with", code);
    exit(code ?? 1);
  }
  console.info("[migrate] OK");
});

function maskUrl(u: string): string {
  return u.replace(/\/\/[^@]+@/, "//***:***@");
}
