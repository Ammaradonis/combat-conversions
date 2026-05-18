"use client";

// Filterable masonry grid for /work (PLAN.md §7.3). Filters live in URL search
// params so views are deep-linkable. Uses CSS Grid masonry (Chrome 121+) with
// a column-based fallback layout for older browsers.

import * as React from "react";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";

import { Badge, Button } from "@cc/ui";
import { ArrowUpRight, X } from "lucide-react";

import { cn } from "@/lib/cn";

import type { DemoProject } from "@/lib/content/demo-projects";
import type { NicheContent } from "@/lib/content/niches";

type ActiveFilters = {
  niche: string[];
  tech: string[];
  metric: string[];
  location: string[];
};

type Props = {
  projects: DemoProject[];
  allCount: number;
  niches: NicheContent[];
  allTech: string[];
  allLocations: string[];
  activeFilters: ActiveFilters;
};

const METRIC_FOCUS = [
  { key: "speed", label: "Speed" },
  { key: "seo", label: "SEO" },
  { key: "leads", label: "Leads" },
  { key: "a11y", label: "A11y" },
];

export function WorkGrid({ projects, allCount, niches, allTech, allLocations, activeFilters }: Props) {
  const router = useRouter();
  const params = useSearchParams();
  const [pending, startTransition] = React.useTransition();

  const setFilter = React.useCallback(
    (key: keyof ActiveFilters, value: string) => {
      const next = new URLSearchParams(params?.toString() ?? "");
      const existing = next.get(key)?.split(",").filter(Boolean) ?? [];
      const has = existing.includes(value);
      const updated = has ? existing.filter((v) => v !== value) : [...existing, value];
      if (updated.length === 0) next.delete(key);
      else next.set(key, updated.join(","));
      startTransition(() => router.replace(`/work?${next.toString()}`, { scroll: false }));
    },
    [params, router],
  );

  const clearAll = React.useCallback(() => {
    startTransition(() => router.replace("/work", { scroll: false }));
  }, [router]);

  const totalFilters =
    activeFilters.niche.length + activeFilters.tech.length + activeFilters.metric.length + activeFilters.location.length;

  return (
    <div className="grid gap-6" data-pending={pending}>
      <div className="grid gap-4 rounded-md border border-border bg-bg p-4 shadow-soft">
        <FilterRow
          label="Niche"
          options={niches.map((n) => ({ key: n.slug, label: n.shortLabel }))}
          active={activeFilters.niche}
          onToggle={(value) => setFilter("niche", value)}
        />
        <FilterRow
          label="Conversion focus"
          options={METRIC_FOCUS.map((m) => ({ key: m.key, label: m.label }))}
          active={activeFilters.metric}
          onToggle={(value) => setFilter("metric", value)}
        />
        <FilterRow
          label="Tech"
          options={allTech.map((t) => ({ key: t, label: t }))}
          active={activeFilters.tech}
          onToggle={(value) => setFilter("tech", value)}
        />
        <FilterRow
          label="Location"
          options={allLocations.map((l) => ({ key: l, label: l }))}
          active={activeFilters.location}
          onToggle={(value) => setFilter("location", value)}
        />
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3">
          <span className="text-sm text-muted">
            Showing {projects.length} of {allCount}{totalFilters ? ` with ${totalFilters} filter${totalFilters > 1 ? "s" : ""}` : ""}.
          </span>
          {totalFilters > 0 ? (
            <Button variant="ghost" onClick={clearAll}>
              Clear filters <X className="size-3.5" />
            </Button>
          ) : null}
        </div>
      </div>

      {projects.length === 0 ? (
        <div className="rounded-md border border-dashed border-border p-12 text-center text-sm text-muted">
          No projects match these filters. <button className="text-accent underline" onClick={clearAll}>Clear all</button> to start over.
        </div>
      ) : (
        <div
          className="grid gap-4"
          style={{
            gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
            gridAutoRows: "minmax(220px, auto)",
            gridTemplateRows: "masonry",
          } as React.CSSProperties}
        >
          {projects.map((project, index) => {
            const span = index % 5 === 0 ? "row-span-2" : index % 7 === 0 ? "row-span-2" : "";
            return (
              <Link key={project.slug} href={`/work/${project.slug}`} className={cn("group block", span)}>
                <article className="relative flex h-full flex-col gap-3 overflow-hidden rounded-md border border-border bg-bg p-5 shadow-soft transition group-hover:-translate-y-0.5 group-hover:shadow-overlay">
                  <header className="flex items-baseline justify-between gap-3">
                    <Badge variant="secondary" className="capitalize">{project.niche.replace("-", " ")}</Badge>
                    <ArrowUpRight className="size-4 text-muted transition group-hover:text-accent" />
                  </header>
                  <h3 className="font-display text-xl font-semibold leading-tight">{project.clientName}</h3>
                  <p className="text-sm text-muted">{project.tagline}</p>
                  <div className="mt-auto grid gap-2">
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <Stat label="LCP" value={`${project.metricsAfter.lcp}s`} accent />
                      <Stat label="SEO" value={`${project.metricsAfter.seo}`} accent />
                      <Stat label="Before" value={`${project.dojoPulseBefore}`} />
                      <Stat label="Pulse" value={`${project.dojoPulseAfter}`} accent />
                    </div>
                    <p className="text-xs font-medium text-accent">{project.conversionLift}</p>
                    <p className="text-xs text-muted">{project.clientLocation}</p>
                  </div>
                </article>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}

function FilterRow({
  label,
  options,
  active,
  onToggle,
}: {
  label: string;
  options: { key: string; label: string }[];
  active: string[];
  onToggle: (value: string) => void;
}) {
  return (
    <div className="grid gap-2">
      <span className="text-xs font-medium uppercase tracking-wide text-muted">{label}</span>
      <div className="flex flex-wrap gap-1.5">
        {options.map((option) => {
          const isActive = active.includes(option.key);
          return (
            <button
              key={option.key}
              type="button"
              onClick={() => onToggle(option.key)}
              aria-pressed={isActive}
              className={cn(
                "rounded-full border border-border bg-bg px-3 py-1.5 text-xs font-medium transition hover:bg-accent-soft",
                isActive && "border-accent bg-accent text-bg shadow-soft",
              )}
            >
              {option.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function Stat({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className="grid">
      <span className="text-[10px] uppercase text-muted">{label}</span>
      <span className={cn("font-mono text-sm font-semibold", accent && "text-accent")}>{value}</span>
    </div>
  );
}
