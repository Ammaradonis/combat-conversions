import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    include: ["app/**/*.test.ts", "app/**/*.test.tsx", "components/**/*.test.tsx", "lib/**/*.test.ts"],
    exclude: ["**/node_modules/**", "**/.next/**", "**/tests/**/*.spec.ts"],
  },
});
