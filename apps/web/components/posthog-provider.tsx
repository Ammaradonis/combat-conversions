"use client";

import { Suspense, useEffect } from "react";

import { PostHogPageView } from "./posthog-page-view";

function shouldLoadOnCurrentHost() {
  if (typeof window === "undefined") return true;
  return !["localhost", "127.0.0.1"].includes(window.location.hostname);
}

export function PostHogProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    const key = process.env.NEXT_PUBLIC_POSTHOG_KEY;
    const host = process.env.NEXT_PUBLIC_POSTHOG_HOST ?? "https://us.i.posthog.com";
    if (!key || !shouldLoadOnCurrentHost()) return;
    const analyticsKey = key;

    const id = window.setTimeout(async () => {
      const { default: posthog } = await import("posthog-js");
      posthog.init(analyticsKey, {
        api_host: host,
        person_profiles: "identified_only",
        capture_pageview: true,
        capture_pageleave: true,
        // Cookieless by default; cookie mode is enabled only after consent.
        persistence: "memory",
        autocapture: true,
        disable_session_recording: true,
        loaded: (ph) => {
          if (process.env.NODE_ENV === "development") ph.opt_out_capturing();
        },
      });
    }, 3500);

    return () => window.clearTimeout(id);
  }, []);

  return (
    <>
      <Suspense fallback={null}>
        <PostHogPageView />
      </Suspense>
      {children}
    </>
  );
}
