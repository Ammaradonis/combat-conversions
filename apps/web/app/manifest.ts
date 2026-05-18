import type { MetadataRoute } from "next";

// PLAN.md §9.10 — PWA manifest. `share_target` lands a shared URL on /audit
// so the OS share sheet becomes another audit-intake surface.

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Combat Conversions",
    short_name: "Combat",
    description: "Live before/after portfolio for martial-arts academies.",
    start_url: "/",
    display: "standalone",
    background_color: "#fafaf7",
    theme_color: "#1a57ff",
    orientation: "portrait-primary",
    scope: "/",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/icon-512-maskable.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
      { src: "/icons/icon-monochrome.png", sizes: "512x512", type: "image/png", purpose: "monochrome" },
    ],
    share_target: {
      action: "/audit",
      method: "GET",
      params: { url: "url", title: "title", text: "text" },
    } as unknown as MetadataRoute.Manifest["share_target"],
    shortcuts: [
      { name: "Free audit", url: "/audit" },
      { name: "Latest work", url: "/work" },
      { name: "Book a call", url: "/book/founder/discovery-call" },
    ],
  };
}
