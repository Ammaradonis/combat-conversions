// Root Prettier config re-exports the shared package config so that
// editor integrations resolve a single source of truth.
import config from "./packages/config/prettier.config.js";
export default config;
