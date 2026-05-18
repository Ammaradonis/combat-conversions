// Tailwind 4 (Oxide) shared preset.
// In Tailwind 4 the preferred surface is the CSS-first `@theme { ... }` block in globals.css.
// This file exposes the brand tokens so they can also be referenced from JS-land
// (Storybook themes, OG image generation, JSDoc tooltips).

export const brand = {
  colors: {
    bg: "#FAFAF7",
    fg: "#0E0E10",
    muted: "#5A5A60",
    accent: "#1A57FF",
    accentSoft: "#E5EDFF",
    oxblood: "#7A1F2B",
    border: "#E5E5E2",
  },
  radius: {
    none: "0px",
    md: "8px",
    lg: "16px",
    full: "9999px",
  },
  fonts: {
    display: "var(--font-display)",
    body: "var(--font-body)",
    mono: "var(--font-mono)",
  },
  ease: {
    primary: "cubic-bezier(0.22, 1, 0.36, 1)",
  },
} as const;

export type BrandTokens = typeof brand;
