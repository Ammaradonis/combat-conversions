"use client";

import { useEffect } from "react";

import { usePathname, useSearchParams } from "next/navigation";

export function PostHogPageView() {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  useEffect(() => {
    if (!pathname) return;
    const key = process.env.NEXT_PUBLIC_POSTHOG_KEY;
    if (!key || ["localhost", "127.0.0.1"].includes(window.location.hostname)) return;

    const id = window.setTimeout(async () => {
      const { default: posthog } = await import("posthog-js");
      const url =
        window.location.origin + pathname + (searchParams?.toString() ? `?${searchParams}` : "");
      posthog.capture("$pageview", { $current_url: url });
    }, 3800);

    return () => window.clearTimeout(id);
  }, [pathname, searchParams]);

  return null;
}
