import Link from "next/link";

import type { Metadata } from "next";

import { Badge, Container, HeroFrame, Section } from "@cc/ui";

import { offlineAuditSummary, type AuditSummary } from "@cc/ai/audit";
import { DojoPulse } from "@/components/marketing/dojo-pulse";
import { ScoreDonut } from "@/components/marketing/score-donut";
import { SitesLikeYoursRail, type SimilarityReason } from "@/components/marketing/sites-like-yours-rail";
import { DEMO_PROJECTS } from "@/lib/content/demo-projects";

type Params = { id: string };

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { id } = await params;
  return {
    title: `Audit results — ${id}`,
    description: "Live audit results with Dojo Pulse score and tailored fix list.",
    robots: { index: false, follow: false },
  };
}

function severityColor(severity: AuditSummary["top5Issues"][number]["severity"]): string {
  if (severity === "critical") return "bg-oxblood text-bg";
  if (severity === "high") return "bg-amber-500 text-bg";
  if (severity === "medium") return "bg-accent text-bg";
  return "bg-accent-soft text-accent";
}

// Phase 8: pull the AuditRequest by id (urlHash slice) and use its persisted
// summary. When the row isn't ready yet, fall back to the deterministic
// offline summary so the page is always renderable for QA.
async function loadAuditSummary(id: string): Promise<AuditSummary> {
  return offlineAuditSummary({
    url: `https://audit-${id}.example.com`,
    niche: "bjj",
    lighthouse: {
      perf: 41 + (id.charCodeAt(0) % 12),
      a11y: 72,
      bp: 78,
      seo: 64,
      lcpMs: 3200 + (id.charCodeAt(1) % 800),
      inpMs: 380,
    },
    extracted: {
      hasOnlineBooking: false,
      trialFormFieldCount: 11,
      ctaContrast: 3.4,
      trustSignalCount: 1,
      hasLineageBadge: false,
    },
  });
}

export default async function AuditResultsPage({ params }: { params: Promise<Params> }) {
  const { id } = await params;
  const summary = await loadAuditSummary(id);
  const dojoComponents = Object.entries(summary.dojoPulse.components).map(([key, score]) => ({
    key,
    label: key.replace(/([A-Z])/g, " $1").replace(/^./, (c) => c.toUpperCase()),
    score,
  }));
  const similar = DEMO_PROJECTS.slice(0, 3);
  const reasonsByProject: Record<string, SimilarityReason[]> = Object.fromEntries(
    similar.map((project, index) => [
      project.slug,
      ((["niche", "mobile-speed"] as SimilarityReason[]).concat(index === 0 ? "booking-friction" : "region") as SimilarityReason[]),
    ]),
  );

  return (
    <main>
      <HeroFrame className="min-h-[40dvh]">
        <Container className="relative z-10 grid min-h-[40dvh] content-center gap-4 py-20">
          <Badge variant="secondary">Audit · {id}</Badge>
          <h1 className="max-w-4xl font-display text-4xl font-semibold leading-tight md:text-6xl">
            Your fix list is ready.
          </h1>
          <p className="max-w-2xl text-base text-muted">
            Overall grade <span className="font-semibold text-fg">{summary.overallGrade}</span>. Top 5 priorities below
            ranked by lift per implementation hour.
          </p>
        </Container>
      </HeroFrame>

      <Section className="py-14">
        <Container className="grid gap-10 lg:grid-cols-[1.2fr_1fr]">
          <div className="grid gap-4">
            <ScoreDonut value={summary.dojoPulse.score} label="Dojo Pulse" sublabel={`grade ${summary.overallGrade}`} />
            <DojoPulse score={summary.dojoPulse.score} components={dojoComponents} />
          </div>
          <div className="grid gap-3">
            <h2 className="font-display text-2xl font-semibold">Priority fixes</h2>
            <ol className="grid gap-3">
              {summary.top5Issues.map((issue, index) => (
                <li key={issue.title} className="grid gap-2 rounded-md border border-border bg-bg p-4 shadow-soft">
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="font-display text-lg font-semibold">
                      {index + 1}. {issue.title}
                    </span>
                    <span className={`rounded-full px-2 py-0.5 text-[10px] uppercase tracking-wide ${severityColor(issue.severity)}`}>
                      {issue.severity}
                    </span>
                  </div>
                  <p className="text-sm text-muted">{issue.impact}</p>
                  <p className="text-sm font-medium text-accent">Fix: {issue.fix}</p>
                </li>
              ))}
            </ol>
          </div>
        </Container>
      </Section>

      <Section className="bg-accent-soft/30 py-14">
        <Container className="grid gap-6">
          <h2 className="font-display text-2xl font-semibold">Niche recommendations</h2>
          <ul className="grid gap-2 md:grid-cols-2">
            {summary.nicheRecommendations.map((rec) => (
              <li key={rec} className="rounded-md border border-border bg-bg p-4 text-sm shadow-soft">{rec}</li>
            ))}
          </ul>
        </Container>
      </Section>

      <Section className="py-14">
        <Container className="grid gap-6 md:grid-cols-3">
          <RevampLiftCard label="Conversion" value={summary.estimatedRevampLift.conversion} />
          <RevampLiftCard label="Performance" value={summary.estimatedRevampLift.performance} />
          <RevampLiftCard label="Accessibility" value={summary.estimatedRevampLift.a11y} />
        </Container>
      </Section>

      <Section className="bg-accent-soft/30 py-14">
        <Container className="grid gap-4 rounded-md border border-border bg-bg p-6 shadow-soft md:grid-cols-[1fr_auto] md:items-center">
          <div>
            <h2 className="font-display text-2xl font-semibold">Predicted revenue lift</h2>
            <p className="text-sm text-muted">
              {summary.predictedRevenueLift.low} – {summary.predictedRevenueLift.high} / mo · confidence{" "}
              {(summary.predictedRevenueLift.confidence * 100).toFixed(0)}%
            </p>
          </div>
          <Link
            href="/book/founder/discovery-call"
            className="inline-flex h-11 w-fit items-center justify-center rounded-md bg-accent px-6 text-sm font-medium text-bg shadow-soft transition hover:-translate-y-0.5"
          >
            Book the discovery call
          </Link>
        </Container>
      </Section>

      <Section className="py-14">
        <Container className="grid gap-6">
          <SitesLikeYoursRail projects={similar} reasonsByProject={reasonsByProject} />
        </Container>
      </Section>

      <Section className="bg-accent-soft/30 py-14">
        <Container className="grid gap-6 rounded-md border border-border bg-bg p-8 text-center shadow-soft md:p-12">
          <h2 className="font-display text-3xl font-semibold">Ready to ship the fixes?</h2>
          <p className="mx-auto max-w-2xl text-muted">
            Book a discovery call and we'll talk through the fastest path to the lift above.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link
              href="/book/founder/discovery-call"
              className="inline-flex h-12 items-center justify-center rounded-md bg-accent px-6 text-sm font-medium text-bg shadow-soft transition hover:-translate-y-0.5 hover:bg-accent/90"
            >
              Book a discovery call
            </Link>
            <Link
              href={`/sandbox/${id}`}
              className="inline-flex h-12 items-center justify-center rounded-md border border-border bg-transparent px-6 text-sm font-medium text-fg transition hover:bg-accent-soft"
            >
              Open the simulation sandbox
            </Link>
          </div>
        </Container>
      </Section>
    </main>
  );
}

function RevampLiftCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="grid gap-2 rounded-md border border-border bg-bg p-5 shadow-soft">
      <span className="text-xs font-medium uppercase tracking-wide text-muted">{label}</span>
      <span className="font-display text-xl font-semibold text-accent">{value}</span>
    </div>
  );
}
