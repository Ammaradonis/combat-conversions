# @cc/ui

Combat Conversions design system. This package owns the forked shadcn-style primitives, motion accents, layout components, and Phase 3 visual-regression targets.

## Brand Tokens

Tokens are CSS-first in `apps/web/app/globals.css` and mirrored in `@cc/config/tailwind.preset`.

| Token | Value | Use |
| --- | --- | --- |
| `--color-bg` | `#FAFAF7` | off-white tatami page background |
| `--color-fg` | `#0E0E10` | near-black ink text |
| `--color-muted` | `#5A5A60` | secondary text |
| `--color-accent` | `#1A57FF` | booking calendar blue and primary CTA |
| `--color-accent-soft` | `#E5EDFF` | circular calendar cell background |
| `--color-oxblood` | `#7A1F2B` | rare danger / hot-lead accent |
| `--color-border` | `#E5E5E2` | hairline borders |

Typography is wired through `--font-display`, `--font-body`, and `--font-mono`. The production set is Space Grotesk Variable, Inter Variable, and JetBrains Mono Variable, self-hosted with `next/font/local` from local package assets and no CDN.

Spacing uses a 4px base. Components keep radii to `0`, `8px`, `16px`, and `9999px`; cards and tool surfaces default to `8px`. Shadows are intentionally sparse: `shadow-soft` for quiet elevation and `shadow-overlay` for dialogs, drawers, popovers, and toasts.

Motion uses the shared ease `cubic-bezier(0.22, 1, 0.36, 1)`. Scroll is handled in the web app by the Lenis provider with a GSAP bridge when those packages are present. Component-level motion here is CSS-backed to keep the owned fork portable.

## Export Surface

`packages/ui/index.ts` re-exports:

- shadcn-style primitives in `primitives`
- motion primitives in `motion`
- layout components in `layout`
- `BookingCalendar` and `Comparator` visual-regression targets for later phases
- conversion-intelligence primitives in `conversion-intelligence`: `ProofDeltaCard`, `ComparatorOverlayToggle`, `HeatmapCanvas`, `GuidedMomentRail`, `DojoPulseGauge`, `LeadBeltBadge`, `RevenueLeakCalculator`, `PainPointWidget`, and `ProgressiveDisclosureSlot`

Storybook lives in `.storybook` and `stories`. The scripts are:

- `pnpm --filter @cc/ui storybook`
- `pnpm --filter @cc/ui build-storybook`

Critical visual-regression surfaces are mirrored in the web app at `/design-system` so Playwright can snapshot the production Tailwind build. Storybook includes desktop, mobile, and reduced-motion stories for the conversion-intelligence primitives.
