import type { MetadataRoute } from "next";

import { CITIES } from "@/lib/content/cities";
import { DEMO_PROJECTS } from "@/lib/content/demo-projects";
import { JOURNAL_POSTS } from "@/lib/content/journal";
import { NICHES } from "@/lib/content/niches";

const SITE = process.env.NEXT_PUBLIC_SITE_URL ?? "https://combatconversions.online";

const PLAYGROUND_WIDGETS = [
  "class-schedule",
  "trial-funnel-calculator",
  "belt-tracker",
  "parent-comm-sms",
  "booking-flow",
  "member-portal",
];

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const staticRoutes: MetadataRoute.Sitemap = [
    "",
    "/work",
    "/services",
    "/process",
    "/journal",
    "/about",
    "/playground",
    "/benchmarks",
    "/audit",
    "/contact",
  ].map((path) => ({
    url: `${SITE}${path}`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: path === "" ? 1 : 0.8,
  }));

  const projectRoutes: MetadataRoute.Sitemap = DEMO_PROJECTS.map((project) => ({
    url: `${SITE}/work/${project.slug}`,
    lastModified: new Date(project.publishedAt),
    changeFrequency: "monthly",
    priority: 0.85,
  }));

  const journalRoutes: MetadataRoute.Sitemap = JOURNAL_POSTS.map((post) => ({
    url: `${SITE}/journal/${post.slug}`,
    lastModified: new Date(post.publishedAt),
    changeFrequency: "monthly",
    priority: 0.7,
  }));

  const nicheRoutes: MetadataRoute.Sitemap = NICHES.map((niche) => ({
    url: `${SITE}/services/${niche.routeSegment}`,
    lastModified: now,
    changeFrequency: "monthly",
    priority: 0.75,
  }));

  const locationRoutes: MetadataRoute.Sitemap = CITIES.map((city) => ({
    url: `${SITE}/locations/${city.slug}`,
    lastModified: now,
    changeFrequency: "monthly",
    priority: 0.55,
  }));

  // Programmatic niche × city pages — guarded by publish gate in the page route.
  const programmaticRoutes: MetadataRoute.Sitemap = NICHES.flatMap((niche) =>
    CITIES.map((city) => ({
      url: `${SITE}/services/${niche.routeSegment}/${city.slug}`,
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
  );

  const playgroundRoutes: MetadataRoute.Sitemap = PLAYGROUND_WIDGETS.map((widget) => ({
    url: `${SITE}/playground/${widget}`,
    lastModified: now,
    changeFrequency: "monthly",
    priority: 0.55,
  }));

  return [
    ...staticRoutes,
    ...projectRoutes,
    ...journalRoutes,
    ...nicheRoutes,
    ...locationRoutes,
    ...programmaticRoutes,
    ...playgroundRoutes,
  ];
}
