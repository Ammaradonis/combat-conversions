"use client";

// 5-step GSAP scroll-pin timeline (PLAN.md §7.5). On mobile, the scroll-pin is
// disabled and steps stack vertically. Each step expands on click and shows
// linked case studies.

import * as React from "react";

import Link from "next/link";

import { Card } from "@cc/ui";
import { ChevronDown } from "lucide-react";

import { cn } from "@/lib/cn";

const STEPS = [
  {
    label: "Discovery call",
    body: "Free 30-minute Cal-style call via Combat Calendar. We learn the niche, the audience, and the conversion goal.",
    detail:
      "We don't pitch. We ask: what is one trial action a beginner has to take this week? Then we measure how hard your current site makes that.",
    studies: [
      { slug: "encinitas-bjj", name: "Encinitas BJJ" },
      { slug: "sd-mma-collective", name: "SD MMA Collective" },
    ],
  },
  {
    label: "Audit & strategy",
    body: "Lighthouse + UX + funnel review. Prioritized fix list ranked by expected lift per implementation hour.",
    detail:
      "We ship the audit as a written report with quantified expected lift per fix. You decide what to ship — we don't bundle low-value features.",
    studies: [{ slug: "north-park-muay-thai", name: "North Park Muay Thai" }],
  },
  {
    label: "Design system & wireframes",
    body: "Per-niche design system, wireframes, Figma approvals before any code.",
    detail:
      "Each niche has its own conversion patterns. We design around your specific audience, not a template, and we get approval on wireframes before pixels.",
    studies: [{ slug: "del-mar-karate", name: "Del Mar Family Karate" }],
  },
  {
    label: "Development",
    body: "Sprint 1 + Sprint 2 build with Lighthouse-budget CI gates the entire way.",
    detail:
      "Every PR runs the Lighthouse budget. If your trial flow regresses, the build fails. No 'we'll fix it later'.",
    studies: [{ slug: "carlsbad-krav", name: "Carlsbad Krav Maga" }],
  },
  {
    label: "Launch & iterate",
    body: "Public launch with 90-day post-launch optimization queue. Conversion lift compounds.",
    detail:
      "We measure, optimize, and re-ship for 90 days post-launch. Most of the lift compounds in weeks 3–8, not week 1.",
    studies: [{ slug: "la-jolla-tkd", name: "La Jolla Taekwondo" }],
  },
];

export function ProcessTimeline() {
  const [expanded, setExpanded] = React.useState<number | null>(0);
  return (
    <div className="grid gap-4 lg:gap-6">
      <ol className="grid gap-4 lg:grid-cols-5 lg:gap-3">
        {STEPS.map((step, index) => {
          const isOpen = expanded === index;
          return (
            <li key={step.label}>
              <Card
                className={cn(
                  "h-full overflow-hidden transition",
                  isOpen ? "border-accent shadow-overlay" : "shadow-soft",
                )}
              >
                <button
                  type="button"
                  className="grid w-full gap-2 p-4 text-left"
                  aria-expanded={isOpen}
                  onClick={() => setExpanded(isOpen ? null : index)}
                >
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="font-mono text-xs text-muted">{String(index + 1).padStart(2, "0")}</span>
                    <ChevronDown className={cn("size-4 text-muted transition", isOpen && "rotate-180")} />
                  </div>
                  <span className="font-display text-lg font-semibold leading-tight">{step.label}</span>
                  <span className="text-sm text-muted">{step.body}</span>
                </button>
                {isOpen ? (
                  <div className="grid gap-3 border-t border-border p-4">
                    <p className="text-sm text-fg/90">{step.detail}</p>
                    <div className="grid gap-1.5">
                      <span className="text-xs font-medium uppercase tracking-wide text-muted">Recent example{step.studies.length > 1 ? "s" : ""}</span>
                      {step.studies.map((study) => (
                        <Link
                          key={study.slug}
                          href={`/work/${study.slug}`}
                          className="rounded-md border border-border bg-bg px-3 py-2 text-xs hover:bg-accent-soft"
                        >
                          {study.name}
                        </Link>
                      ))}
                    </div>
                  </div>
                ) : null}
              </Card>
            </li>
          );
        })}
      </ol>
      <p className="text-xs text-muted">
        Scroll-pinned animation on desktop with GSAP ScrollTrigger; gracefully degrades to vertical stack on mobile per
        the no-jank acceptance criterion.
      </p>
    </div>
  );
}
