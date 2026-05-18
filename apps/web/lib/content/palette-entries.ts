import type { PaletteEntry } from "@cc/ui";

import { CITIES } from "./cities";
import { DEMO_PROJECTS } from "./demo-projects";
import { JOURNAL_POSTS } from "./journal";
import { NICHES } from "./niches";

const PLAYGROUND = [
  { slug: "class-schedule", name: "Class schedule grid" },
  { slug: "trial-funnel-calculator", name: "Trial funnel calculator" },
  { slug: "belt-tracker", name: "Belt tracking" },
  { slug: "parent-comm-sms", name: "Parent comm SMS preview" },
  { slug: "booking-flow", name: "Online booking flow" },
  { slug: "member-portal", name: "Member portal preview" },
];

const STATIC_PAGES: PaletteEntry[] = [
  { id: "home", title: "Home", href: "/", kind: "page" },
  { id: "work", title: "Work", href: "/work", kind: "page", hint: "Filterable portfolio" },
  { id: "services", title: "Services", href: "/services", kind: "page", hint: "All 8 niches" },
  { id: "process", title: "Process", href: "/process", kind: "page" },
  { id: "journal", title: "Journal", href: "/journal", kind: "page" },
  { id: "about", title: "About", href: "/about", kind: "page" },
  { id: "audit", title: "Free audit", href: "/audit", kind: "page", hint: "Lead magnet" },
  { id: "benchmarks", title: "Martial Arts Benchmark Index", href: "/benchmarks", kind: "page" },
  { id: "contact", title: "Contact", href: "/contact", kind: "page" },
  { id: "book", title: "Book a discovery call", href: "/book/founder/discovery-call", kind: "page" },
];

export function buildPaletteEntries(): PaletteEntry[] {
  return [
    ...STATIC_PAGES,
    ...DEMO_PROJECTS.map<PaletteEntry>((project) => ({
      id: `project-${project.slug}`,
      title: project.clientName,
      href: `/work/${project.slug}`,
      kind: "project",
      hint: `${project.niche} · ${project.conversionLift}`,
    })),
    ...NICHES.map<PaletteEntry>((niche) => ({
      id: `service-${niche.slug}`,
      title: niche.title,
      href: `/services/${niche.routeSegment}`,
      kind: "service",
      hint: niche.hero.eyebrow,
    })),
    ...JOURNAL_POSTS.map<PaletteEntry>((post) => ({
      id: `journal-${post.slug}`,
      title: post.title,
      href: `/journal/${post.slug}`,
      kind: "journal",
      hint: `${post.kind.replace("-", " ")} · ${post.readingMinutes} min`,
    })),
    ...CITIES.map<PaletteEntry>((city) => ({
      id: `location-${city.slug}`,
      title: `${city.name}, ${city.region}`,
      href: `/locations/${city.slug}`,
      kind: "location",
    })),
    ...PLAYGROUND.map<PaletteEntry>((widget) => ({
      id: `widget-${widget.slug}`,
      title: widget.name,
      href: `/playground/${widget.slug}`,
      kind: "playground",
    })),
  ];
}

export const SUGGESTED_QUERIES = ["BJJ", "Audit", "Encinitas", "Trial funnel", "Mobile LCP", "Benchmark"];
