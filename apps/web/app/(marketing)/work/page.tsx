import type { Metadata } from "next";

import { Container, HeroFrame, Section } from "@cc/ui";

import { WorkGrid } from "@/components/marketing/work-grid";
import { DEMO_PROJECTS, getAllUniqueLocations, getAllUniqueTech } from "@/lib/content/demo-projects";
import { NICHES } from "@/lib/content/niches";

export const metadata: Metadata = {
  title: "Work — live before/after revamps",
  description:
    "Filterable portfolio of every martial-arts academy revamp we've shipped. Drag the divider yourself between the real old site and the real new site.",
  alternates: { canonical: "/work" },
};

type SearchParams = Promise<{
  niche?: string | string[];
  tech?: string | string[];
  metric?: string | string[];
  location?: string | string[];
}>;

function toArray(value: string | string[] | undefined): string[] {
  if (!value) return [];
  if (Array.isArray(value)) return value;
  return value.split(",").filter(Boolean);
}

export default async function WorkPage({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;
  const niches = toArray(sp.niche);
  const techs = toArray(sp.tech);
  const metrics = toArray(sp.metric);
  const locations = toArray(sp.location);

  const filtered = DEMO_PROJECTS.filter((project) => {
    if (niches.length && !niches.includes(project.niche)) return false;
    if (techs.length && !project.techStack.some((t) => techs.includes(t))) return false;
    if (locations.length && !locations.includes(project.clientLocation)) return false;
    if (metrics.length) {
      const has = metrics.some((m) => {
        if (m === "speed") return project.metricsAfter.lcp <= 2;
        if (m === "seo") return project.metricsAfter.seo >= 95;
        if (m === "leads") return /\+[0-9]/.test(project.conversionLift);
        if (m === "a11y") return project.metricsAfter.a11y >= 95;
        return false;
      });
      if (!has) return false;
    }
    return true;
  });

  return (
    <main>
      <HeroFrame className="min-h-[44dvh]">
        <Container className="relative z-10 grid min-h-[44dvh] content-center gap-4 py-20">
          <p className="text-sm font-medium text-accent">Portfolio</p>
          <h1 className="max-w-4xl font-display text-5xl font-semibold leading-none md:text-7xl">
            Every revamp, live.
          </h1>
          <p className="max-w-2xl text-lg leading-8 text-muted">
            Filter by niche, tech, conversion focus, or location. Each card opens a deep case study with a draggable
            before/after comparator. Both sides are real.
          </p>
        </Container>
      </HeroFrame>
      <Section className="py-12">
        <Container>
          <WorkGrid
            projects={filtered}
            allCount={DEMO_PROJECTS.length}
            niches={NICHES}
            allTech={getAllUniqueTech()}
            allLocations={getAllUniqueLocations()}
            activeFilters={{ niche: niches, tech: techs, metric: metrics, location: locations }}
          />
        </Container>
      </Section>
    </main>
  );
}
