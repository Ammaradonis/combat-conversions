// PLAN.md §9.3 — WCAG 2.2 AA skip-link. Visually hidden until focused.

export function SkipLink() {
  return (
    <a
      href="#main"
      className="sr-only absolute left-3 top-3 z-[100] inline-flex h-10 items-center rounded-md bg-fg px-4 text-sm font-medium text-bg focus:not-sr-only focus-visible:not-sr-only focus-visible:outline-2 focus-visible:outline-accent"
    >
      Skip to main content
    </a>
  );
}
