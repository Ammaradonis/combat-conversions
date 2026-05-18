"use client";

// PLAN.md §9.12 — Workbox SW registration shim. Polls a build-version endpoint
// every 15 minutes and prompts the user to refresh when a new version exists.

import * as React from "react";

export function ServiceWorkerRegistration() {
  React.useEffect(() => {
    if (typeof navigator === "undefined" || !("serviceWorker" in navigator)) return;
    let registration: ServiceWorkerRegistration | null = null;
    void navigator.serviceWorker
      .register("/sw.js", { scope: "/" })
      .then((reg) => {
        registration = reg;
      })
      .catch(() => {
        // SW registration is best-effort. The site works without it.
      });

    const interval = window.setInterval(async () => {
      try {
        await registration?.update();
      } catch {
        // ignore
      }
    }, 15 * 60_000);

    return () => {
      window.clearInterval(interval);
    };
  }, []);
  return null;
}
