import path from "node:path";
import { fileURLToPath } from "node:url";

import { postgresAdapter } from "@payloadcms/db-postgres";
import { lexicalEditor } from "@payloadcms/richtext-lexical";
import { buildConfig } from "payload";

import { collections } from "./payload/collections";

const dirname = path.dirname(fileURLToPath(import.meta.url));

const databaseUrl =
  process.env.DATABASE_URL ?? "postgresql://localhost/combat_conversions_dev";

export default buildConfig({
  admin: {
    user: "users",
    meta: {
      titleSuffix: " · Combat Conversions Admin",
      icons: [{ rel: "icon", type: "image/png", url: "/admin-icon.png" }],
    },
  },
  collections,
  editor: lexicalEditor({}),
  secret: process.env.PAYLOAD_SECRET ?? "dev-only-payload-secret-change-me-immediately-please",
  db: postgresAdapter({
    pool: {
      connectionString: databaseUrl,
    },
    push: false,
    migrationDir: path.resolve(dirname, "../../packages/db/migrations"),
  }),
  typescript: {
    outputFile: path.resolve(dirname, "payload-types.ts"),
  },
  serverURL: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  cors: [
    "http://localhost:3000",
    "https://combatconversions.online",
    "https://www.combatconversions.online",
  ],
  csrf: [
    "http://localhost:3000",
    "https://combatconversions.online",
    "https://www.combatconversions.online",
  ],
  graphQL: { disable: true },
  telemetry: false,
});
