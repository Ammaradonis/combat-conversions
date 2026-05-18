import shared from "../../packages/config/eslint.config.js";

export default [
  ...shared,
  {
    // public/ ships static assets verbatim — including the beacon script
    // that runs in third-party browsers (PLAN.md §8.11 CIE-24).
    ignores: ["public/**/*.js"],
  },
  {
    rules: {
      // Next.js renders <iframe> via JSX; the shared rule already enforces
      // loading="lazy". Re-affirm it as an error here.
      "@cc/iframe/iframe-lazy": "error",
    },
  },
];
