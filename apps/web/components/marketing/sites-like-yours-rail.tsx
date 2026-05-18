// Sites Like Yours rail (CIE-22). Renders 3 closest matches with visible
// "why it matched" reasons. PLAN.md §7.13.

import Link from "next/link";

import { Badge, Card, CardContent } from "@cc/ui";
import { ArrowUpRight } from "lucide-react";

import type { DemoProject } from "@/lib/content/demo-projects";

export type SimilarityReason = "niche" | "tech" | "region" | "booking-friction" | "mobile-speed";

const REASON_LABEL: Record<SimilarityReason, string> = {
  niche: "Same niche",
  tech: "Similar tech stack",
  region: "Nearby region",
  "booking-friction": "Similar booking friction",
  "mobile-speed": "Similar mobile-speed deficit",
};

export function SitesLikeYoursRail({
  projects,
  reasonsByProject,
  highlightMomentSlug = "comparator",
}: {
  projects: DemoProject[];
  reasonsByProject?: Record<string, SimilarityReason[]>;
  highlightMomentSlug?: string;
}) {
  if (projects.length === 0) return null;
  return (
    <div className="grid gap-4">
      <header className="grid gap-1">
        <h2 className="font-display text-2xl font-semibold">Sites like yours</h2>
        <p className="text-sm text-muted">3 closest matches based on niche, stack, region, and conversion-friction shape.</p>
      </header>
      <div className="grid gap-4 md:grid-cols-3">
        {projects.slice(0, 3).map((project) => {
          const reasons = reasonsByProject?.[project.slug] ?? (["niche", "mobile-speed"] as SimilarityReason[]);
          return (
            <Link
              key={project.slug}
              href={`/work/${project.slug}#${highlightMomentSlug}`}
              className="group"
            >
              <Card className="h-full overflow-hidden transition group-hover:-translate-y-0.5 group-hover:shadow-overlay">
                <CardContent className="grid gap-3 p-5">
                  <div className="flex items-baseline justify-between gap-3">
                    <Badge variant="secondary" className="capitalize">{project.niche.replace("-", " ")}</Badge>
                    <ArrowUpRight className="size-4 text-muted transition group-hover:text-accent" />
                  </div>
                  <h3 className="font-display text-lg font-semibold leading-tight">{project.clientName}</h3>
                  <p className="text-sm text-muted">{project.tagline}</p>
                  <ul className="mt-1 flex flex-wrap gap-1.5">
                    {reasons.map((reason) => (
                      <li key={reason}>
                        <span className="rounded-full bg-accent-soft px-2 py-0.5 text-[10px] uppercase text-accent">
                          {REASON_LABEL[reason]}
                        </span>
                      </li>
                    ))}
                  </ul>
                  <p className="text-xs font-medium text-accent">{project.conversionLift}</p>
                </CardContent>
              </Card>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
