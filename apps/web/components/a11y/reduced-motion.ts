// PLAN.md §9.3 — Reduced-motion gate. Returns true when the user has set
// prefers-reduced-motion: reduce, so Lenis / GSAP / R3F animations can opt
// out gracefully. Server-safe: returns false during SSR (no animation), then
// hydrates to the real value.

import * as React from "react";

export function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = React.useState(false);
  React.useEffect(() => {
    if (typeof window === "undefined") return;
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(media.matches);
    const handler = (event: MediaQueryListEvent) => setReduced(event.matches);
    media.addEventListener("change", handler);
    return () => media.removeEventListener("change", handler);
  }, []);
  return reduced;
}
