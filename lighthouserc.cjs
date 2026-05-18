// PLAN.md §9.1 — Lighthouse CI budget gate.
// Run via `pnpm lh:ci` (see scripts/run-lighthouse-ci.mjs).
// The CI job posts the report to the PR as a comment.

/** @type {import('@lhci/cli').Config} */
module.exports = {
  ci: {
    collect: {
      // URLs are read from LHCI_URLS at runtime so we can target preview deploys
      // without editing this file.
      startServerCommand: process.env.LHCI_NO_SERVER === "1" ? undefined : "pnpm --filter web start",
      url: (process.env.LHCI_URLS ?? "http://localhost:3000").split(","),
      numberOfRuns: 3,
      settings: {
        preset: "desktop",
        chromeFlags: "--no-sandbox --headless=new",
        // Mobile run is invoked separately by the matrix in CI.
        skipAudits: ["uses-http2"],
      },
    },
    assert: {
      assertions: {
        "categories:performance": ["error", { minScore: 0.92 }],
        "categories:accessibility": ["error", { minScore: 0.95 }],
        "categories:best-practices": ["error", { minScore: 0.95 }],
        "categories:seo": ["error", { minScore: 0.95 }],
        "first-contentful-paint": ["error", { maxNumericValue: 1500 }],
        interactive: ["error", { maxNumericValue: 3000 }],
        "cumulative-layout-shift": ["error", { maxNumericValue: 0.05 }],
        "total-blocking-time": ["error", { maxNumericValue: 200 }],
        "uses-text-compression": "warn",
        "render-blocking-resources": "warn",
      },
    },
    upload: {
      target: "temporary-public-storage",
    },
  },
};
