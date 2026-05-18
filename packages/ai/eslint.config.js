import shared from "../config/eslint.config.js";

export default [
  ...shared,
  {
    files: ["evals/**/*.js", "evals/**/*.mjs"],
    languageOptions: {
      globals: {
        module: "readonly",
        require: "readonly",
        process: "readonly",
        console: "readonly",
      },
    },
    rules: {
      "no-undef": "off",
    },
  },
];
