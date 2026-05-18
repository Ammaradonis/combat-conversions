// @ts-check
import path from "node:path";
import { fileURLToPath } from "node:url";
import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";
import { withSentryConfig } from "@sentry/nextjs";

initOpenNextCloudflareForDev();

const workspaceRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");

/** @type {import("next").NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  reactCompiler: true,
  // Next 16 cache components currently reject explicit route runtime exports.
  // The app relies on Edge route handlers for Cloudflare deployment, so keep
  // cache components off until those features can coexist.
  cacheComponents: false,
  poweredByHeader: false,
  typedRoutes: true,
  allowedDevOrigins: ["localhost", "127.0.0.1"],
  experimental: {
    serverActions: { bodySizeLimit: "2mb" },
  },
  turbopack: {
    root: workspaceRoot,
    rules: {
      "*.ttf.bin": {
        type: "bytes",
      },
    },
  },
  images: {
    loader: "custom",
    loaderFile: "./lib/cloudflare-image-loader.ts",
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      { protocol: "https", hostname: "*.combatconversions.online" },
      { protocol: "https", hostname: "*.r2.cloudflarestorage.com" },
      { protocol: "https", hostname: "imagedelivery.net" },
    ],
  },
  transpilePackages: [
    "@cc/ui",
    "@cc/booking-core",
    "@cc/crm-core",
    "@cc/db",
    "@cc/ai",
    "@cc/comparator-protocol",
  ],
  serverExternalPackages: [
    "@payloadcms/db-postgres",
    "@payloadcms/drizzle",
    "drizzle-kit",
    "esbuild",
    "esbuild-register",
  ],
  // Security headers (CSP, HSTS, COOP, Permissions-Policy, Trusted-Types) are
  // now emitted by apps/web/middleware.ts per-request so each response can
  // carry the page's CSP nonce (PLAN.md §9.4 + §9.13).
  async headers() {
    return [];
  },
  async redirects() {
    return [
      {
        source: "/admin",
        destination: "/admin/login",
        has: [{ type: "cookie", key: "payload-token", value: "" }],
        permanent: false,
      },
    ];
  },
};

const sentryConfig = {
  silent: process.env.CI !== "true",
  widenClientFileUpload: true,
  tunnelRoute: "/monitoring",
  hideSourceMaps: true,
  disableLogger: true,
  automaticVercelMonitors: false,
  org: process.env.SENTRY_ORG,
  project: process.env.SENTRY_PROJECT,
};

const wrappedConfig =
  isValidDsn(process.env.NEXT_PUBLIC_SENTRY_DSN) || isValidDsn(process.env.SENTRY_DSN)
    ? withSentryConfig(nextConfig, sentryConfig)
    : nextConfig;

export default wrappedConfig;

function isValidDsn(value) {
  if (!value) return false;
  try {
    new URL(value);
    return true;
  } catch {
    return false;
  }
}
