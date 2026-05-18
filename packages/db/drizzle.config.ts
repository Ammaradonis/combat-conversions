import { defineConfig } from "drizzle-kit";
// @ts-expect-error root helper is ESM JavaScript.
import { loadLocalEnv } from "../../scripts/load-local-env.mjs";

loadLocalEnv();

const url = process.env.DATABASE_URL;
if (!url) {
  // Drizzle Kit reads this lazily; warn instead of throwing so commands like
  // `drizzle-kit generate` still work in pre-deploy CI without a live URL.
  console.warn("[drizzle] DATABASE_URL is not set. Migration commands will fail at runtime.");
}

export default defineConfig({
  schema: "./schema/index.ts",
  out: "./migrations",
  dialect: "postgresql",
  dbCredentials: {
    url: url ?? "postgresql://localhost/placeholder",
  },
  verbose: true,
  strict: true,
  // We keep migration files explicit; never auto-apply destructive ops.
  migrations: {
    schema: "public",
  },
});
