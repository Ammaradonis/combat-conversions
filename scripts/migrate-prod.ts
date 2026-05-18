import { spawn } from "node:child_process";
import { createInterface } from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  console.error("[migrate-prod] DATABASE_URL is required.");
  process.exit(1);
}

const host = new URL(databaseUrl).hostname;
const rl = createInterface({ input, output });
const answer = await rl.question(
  `[migrate-prod] Type ${host} to apply migrations with pnpm db:migrate: `,
);
rl.close();

if (answer !== host) {
  console.error("[migrate-prod] Confirmation did not match. Aborting.");
  process.exit(1);
}

const child = spawn("pnpm", ["db:migrate"], {
  stdio: "inherit",
  shell: process.platform === "win32",
  env: {
    ...process.env,
    npm_config_pm_on_fail: "ignore",
    npm_config_verify_deps_before_run: "false",
  },
});

child.on("exit", (code) => {
  process.exit(code ?? 1);
});
