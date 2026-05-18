/** @type {import("prettier").Config} */
const config = {
  semi: true,
  singleQuote: false,
  trailingComma: "all",
  printWidth: 100,
  tabWidth: 2,
  useTabs: false,
  arrowParens: "always",
  bracketSpacing: true,
  bracketSameLine: false,
  endOfLine: "lf",
  plugins: ["prettier-plugin-tailwindcss"],
  tailwindFunctions: ["cn", "clsx", "cva", "twMerge"],
  overrides: [
    {
      files: ["*.md", "*.mdx"],
      options: { proseWrap: "preserve" },
    },
    {
      files: ["*.yml", "*.yaml"],
      options: { singleQuote: false },
    },
  ],
};

export default config;
