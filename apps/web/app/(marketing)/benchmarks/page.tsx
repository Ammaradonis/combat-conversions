import type { Metadata } from "next";

import { Badge, Card, CardContent, Container, HeroFrame, Section } from "@cc/ui";

import { BENCHMARKS, MIN_PUBLIC_SAMPLE_SIZE } from "@/lib/content/benchmarks";
import { NICHES } from "@/lib/content/niches";

export const metadata: Metadata = {
  title: "Martial Arts Benchmark Index",
  description: "Aggregate per-niche website health data — performance, trust signals, trial-funnel friction, Dojo Pulse percentiles.",
  alternates: { canonical: "/benchmarks" },
};

function fmt(value: number, unit: string): string {
  if (unit === "s") return `${value.toFixed(1)}${unit}`;
  return `${Math.round(value * 10) / 10}${unit}`;
}

export default function BenchmarksPage() {
  return (
    <main>
      <HeroFrame className="min-h-[48dvh]">
        <Container className="relative z-10 grid min-h-[48dvh] content-center gap-4 py-20">
          <p className="text-sm font-medium text-accent">Benchmarks</p>
          <h1 className="max-w-4xl font-display text-5xl font-semibold leading-none md:text-7xl">Martial Arts Benchmark Index.</h1>
          <p className="max-w-2xl text-lg leading-8 text-muted">
            Aggregate per-niche website intelligence. Public rows use a minimum sample threshold of {MIN_PUBLIC_SAMPLE_SIZE}
            {" "}academies and rounded percentile bands. Internal admin views show precise distributions.
          </p>
        </Container>
      </HeroFrame>
      <Section className="py-14">
        <Container className="grid gap-10">
          {NICHES.map((niche) => {
            const cards = BENCHMARKS.filter((b) => b.niche === niche.slug && b.sampleSize >= MIN_PUBLIC_SAMPLE_SIZE);
            if (cards.length === 0) return null;
            return (
              <section key={niche.slug} className="grid gap-4">
                <header className="flex flex-wrap items-baseline justify-between gap-3">
                  <h2 className="font-display text-2xl font-semibold">{niche.shortLabel}</h2>
                  <Badge variant="outline">{cards.length} metrics</Badge>
                </header>
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {cards.map((card) => (
                    <Card key={card.metricKey} className="overflow-hidden">
                      <CardContent className="grid gap-3 p-5">
                        <div className="flex items-baseline justify-between gap-3">
                          <span className="text-sm font-medium text-muted">{card.label}</span>
                          <Badge variant="secondary">n = {card.sampleSize}</Badge>
                        </div>
                        <div className="grid grid-cols-3 gap-3">
                          <Percentile label="p10" value={fmt(card.p10, card.unit)} />
                          <Percentile label="p50" value={fmt(card.p50, card.unit)} accent />
                          <Percentile label="p90" value={fmt(card.p90, card.unit)} />
                        </div>
                        <div className="flex items-baseline justify-between border-t border-border pt-2 text-xs">
                          <span className="text-muted">Top performer</span>
                          <span className="font-mono font-semibold text-accent">{fmt(card.topPerformerValue, card.unit)}</span>
                        </div>
                        <p className="text-xs text-muted">{card.description}</p>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </section>
            );
          })}
        </Container>
      </Section>
      <Section className="bg-accent-soft/30 py-10">
        <Container className="grid gap-3 rounded-md border border-border bg-bg p-6 text-sm text-muted shadow-soft">
          <p className="font-medium text-fg">Methodology</p>
          <p>
            Benchmarks come from a sample of public audits, teardown reports, beacon installs, and case-study deltas.
            Only niches with at least {MIN_PUBLIC_SAMPLE_SIZE} sampled academies appear in the public view. Internal
            distributions, individual academy attribution, and benchmark drift over time are restricted to authenticated
            admins.
          </p>
        </Container>
      </Section>
    </main>
  );
}

function Percentile({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className="grid gap-1 text-center">
      <span className="text-[10px] uppercase tracking-wide text-muted">{label}</span>
      <span className={`font-mono text-base font-semibold ${accent ? "text-accent" : "text-fg"}`}>{value}</span>
    </div>
  );
}
