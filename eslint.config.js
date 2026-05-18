// Root ESLint flat config re-exports the shared package config.
// Workspace packages can override locally if they need a different rule set.
import shared from "./packages/config/eslint.config.js";
export default shared;
