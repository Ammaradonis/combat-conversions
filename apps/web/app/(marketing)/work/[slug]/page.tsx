import { notFound } from "next/navigation";
import Link from "next/link";

import type { Metadata } from "next";

import {
  Badge,
  Comparator,
  Container,
  HeroFrame,
  NicheBadge,
  Section,
  TechChip,
  type ComparatorProofMetric,
} from "@cc/ui";
import * as Icons from "lucide-react";

import { DojoPulse, DEFAULT_DOJO_PULSE_COMPONENTS } from "@/components/marketing/dojo-pulse";
import { GuidedDemoRail } from "@/components/marketing/guided-demo-rail";
import { MetricsDashboard } from "@/components/marketing/metrics-dashboard";
import { ProofDeltaCards } from "@/components/marketing/proof-delta-cards";
import { RelatedProjects } from "@/components/marketing/related-projects";
import {
  DEMO_PROJECTS,
  getDemoProjectBySlug,
  getRelatedDemoProjects,
} from "@/lib/content/demo-projects";
import { NICHES } from "@/lib/content/niches";

type Params = { slug: string };

export async function generateStaticParams(): Promise<Params[]> {
  return DEMO_PROJECTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const project = getDemoProjectBySlug(slug);
  if (!project) return { title: "Case study not found" };
  return {
    title: `${project.clientName} — case study`,
    description: project.tagline,
    alternates: { canonical: `/work/${project.slug}` },
    openGraph: {
      title: `${project.clientName} — Combat Conversions`,
      description: project.tagline,
      url: `/work/${project.slug}`,
      images: [`/api/og/case-study?slug=${project.slug}`],
    },
    twitter: {
      card: "summary_large_image",
      title: `${project.clientName} — Combat Conversions`,
      description: project.tagline,
      images: [`/api/og/case-study?slug=${project.slug}&platform=twitter`],
    },
  };
}

export default async function CaseStudyPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const project = getDemoProjectBySlug(slug);
  if (!project) notFound();
  const niche = NICHES.find((n) => n.slug === project.niche);
  const related = getRelatedDemoProjects(project.slug, project.niche);

  const proofMetricsForComparator: ComparatorProofMetric[] = project.proofMetrics.map((m) => ({
    label: m.label,
    before: m.before,
    after: m.after,
    delta: m.delta,
    source: m.source,
    confidence: m.confidence,
  }));

  const dojoComponents = DEFAULT_DOJO_PULSE_COMPONENTS.map((component, index) => {
    const seedScores = [
      project.metricsAfter.perf,
      project.metricsAfter.perf > 90 ? 95 : project.metricsAfter.perf,
      project.metricsAfter.a11y,
      Math.max(60, project.dojoPulseAfter - 5),
      Math.max(60, project.dojoPulseAfter - 8),
      Math.max(60, project.metricsAfter.bp),
      Math.max(60, project.dojoPulseAfter - 12),
    ];
    return { ...component, score: seedScores[index] ?? project.dojoPulseAfter };
  });

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: `${project.clientName} — Combat Conversions case study`,
    headline: project.tagline,
    datePublished: project.publishedAt,
    author: { "@type": "Organization", name: "Combat Conversions" },
    about: niche?.title,
    mentions: [
      { "@type": "Organization", name: project.clientName },
      { "@type": "Place", name: project.clientLocation },
    ],
  };

  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Work", item: "/work" },
      { "@type": "ListItem", position: 2, name: project.clientName, item: `/work/${project.slug}` },
    ],
  };

  return (
    <main>
      <script type="application/ld+json" suppressHydrationWarning dangerouslySetInnerHTML={{ __html: JSON.stringify([jsonLd, breadcrumbLd]) }} />

      <HeroFrame className="min-h-[62dvh]">
        <Container className="relative z-10 grid min-h-[62dvh] content-center gap-5 py-20">
          <nav aria-label="breadcrumb" className="flex items-center gap-1.5 text-xs text-muted">
            <Link href="/work" className="hover:text-fg">Work</Link>
            <span aria-hidden>/</span>
            <span className="text-fg">{project.clientName}</span>
          </nav>
          <div className="flex flex-wrap items-center gap-2">
            <NicheBadge>{niche?.shortLabel ?? project.niche}</NicheBadge>
            <Badge variant="outline">{project.clientLocation}</Badge>
          </div>
          <h1 className="max-w-4xl font-display text-5xl font-semibold leading-none md:text-7xl">{project.clientName}</h1>
          <p className="max-w-3xl text-lg leading-8 text-muted">{project.tagline}</p>
          <div className="flex flex-wrap items-center gap-3">
            <Link
              href={`#comparator`}
              className="inline-flex h-12 items-center justify-center rounded-md bg-accent px-6 text-sm font-medium text-bg shadow-soft transition hover:-translate-y-0.5 hover:bg-accent/90"
            >
              View live comparison
            </Link>
            <Link
              href="/audit"
              className="inline-flex h-12 items-center justify-center rounded-md border border-border bg-transparent px-6 text-sm font-medium text-fg transition hover:bg-accent-soft"
            >
              Get my free audit
            </Link>
          </div>
        </Container>
      </HeroFrame>

      <Section className="py-14">
        <Container className="grid gap-12 lg:grid-cols-[1.4fr_1fr]">
          <article className="grid gap-5 text-base leading-7 text-muted">
            {project.storyParagraphs.map((paragraph, index) => (
              <p key={index} className="text-fg/85">{paragraph}</p>
            ))}
          </article>
          <aside className="grid gap-4">
            <MetricsDashboard before={project.metricsBefore} after={project.metricsAfter} />
            <DojoPulse score={project.dojoPulseAfter} before={project.dojoPulseBefore} components={dojoComponents} />
          </aside>
        </Container>
      </Section>

      <Section id="comparator" className="bg-accent-soft/40 py-14">
        <Container className="grid gap-6">
          <header className="flex flex-wrap items-end justify-between gap-3">
            <div className="grid gap-2">
              <h2 className="font-display text-3xl font-semibold">Drag the divider</h2>
              <p className="max-w-2xl text-sm text-muted">
                Both sides are live HTML running through our comparator bridge. No screenshots, no video, no GIF.
              </p>
            </div>
            <GuidedDemoRail projectId={project.slug} moments={project.highlightMoments} />
          </header>
          <Comparator
            projectId={project.slug}
            projectName={project.clientName}
            beforeHtml={project.oldHtml}
            afterHtml={project.newHtml}
            proofMetrics={proofMetricsForComparator}
          />
        </Container>
      </Section>

      <Section className="py-14">
        <Container className="grid gap-10">
          <header className="grid gap-2">
            <h2 className="font-display text-3xl font-semibold">Proof deltas</h2>
            <p className="max-w-2xl text-sm text-muted">Each card labels its source and confidence — observed (real visitors), synthetic (Lighthouse), or modeled (from coefficients).</p>
          </header>
          <ProofDeltaCards metrics={project.proofMetrics} />
        </Container>
      </Section>

      <Section className="py-14">
        <Container className="grid gap-10 md:grid-cols-2">
          <div className="grid gap-4">
            <h2 className="font-display text-2xl font-semibold">Tech stack</h2>
            <div className="flex flex-wrap gap-2">
              {project.techStack.map((tech) => <TechChip key={tech} label={tech} />)}
            </div>
          </div>
          <div className="grid gap-4">
            <h2 className="font-display text-2xl font-semibold">What the visitor sees</h2>
            <p className="text-sm text-muted">
              Mobile booking flow lives on the hero. Trust signals beside the CTA. Schedule grouped by experience. Combat Calendar handles the form.
            </p>
            <p className="text-sm font-medium text-accent">{project.conversionLift}</p>
          </div>
        </Container>
      </Section>

      <Section className="bg-accent-soft/30 py-14">
        <Container className="grid gap-6">
          <h2 className="font-display text-3xl font-semibold">Key features added</h2>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {project.keyFeatures.map((feature) => {
              const Icon = (Icons as unknown as Record<string, Icons.LucideIcon>)[feature.icon] ?? Icons.Sparkles;
              return (
                <div key={feature.title} className="grid gap-2 rounded-md border border-border bg-bg p-5 shadow-soft">
                  <Icon aria-hidden className="size-5 text-accent" />
                  <h3 className="font-display text-lg font-semibold">{feature.title}</h3>
                  <p className="text-sm text-muted">{feature.description}</p>
                </div>
              );
            })}
          </div>
        </Container>
      </Section>

      <Section className="py-14">
        <Container className="grid gap-6">
          <h2 className="font-display text-3xl font-semibold">Process timeline</h2>
          <ol className="grid gap-3 md:grid-cols-5">
            {[
              { label: "Discovery", body: "Free intro call + audit kickoff" },
              { label: "Audit", body: "Lighthouse + UX + funnel review" },
              { label: "Design", body: "Wireframes + system + approvals" },
              { label: "Build", body: "Sprint 1 + Sprint 2 + QA" },
              { label: "Launch", body: "90-day optimization queue" },
            ].map((step, index) => (
              <li key={step.label} className="grid gap-1 rounded-md border border-border bg-bg p-4 shadow-soft">
                <span className="text-xs font-medium uppercase tracking-wide text-muted">Step {index + 1}</span>
                <span className="font-display text-lg font-semibold">{step.label}</span>
                <span className="text-sm text-muted">{step.body}</span>
              </li>
            ))}
          </ol>
        </Container>
      </Section>

      <Section className="bg-fg py-14 text-bg">
        <Container className="grid gap-6 text-center">
          <p className="text-sm uppercase tracking-wide text-bg/60">Conversion lift</p>
          <p className="font-display text-5xl font-semibold md:text-7xl">{project.conversionLift}</p>
          <p className="text-sm text-bg/70">Observed over the post-launch measurement window.</p>
        </Container>
      </Section>

      <Section className="py-14">
        <Container className="grid gap-6">
          <h2 className="font-display text-3xl font-semibold">Testimonial</h2>
          <blockquote className="grid gap-3 rounded-md border-l-4 border-accent bg-bg p-6 shadow-soft">
            <p className="text-lg italic text-fg">"{project.testimonial.body}"</p>
            <footer className="text-sm text-muted">— {project.testimonial.authorName}, {project.testimonial.authorRole}</footer>
          </blockquote>
        </Container>
      </Section>

      {related.length > 0 ? (
        <Section className="py-14">
          <Container>
            <RelatedProjects projects={related} />
          </Container>
        </Section>
      ) : null}

      <Section className="bg-accent-soft/40 py-14">
        <Container className="grid gap-6 rounded-md border border-border bg-bg p-8 text-center shadow-soft md:p-12">
          <h2 className="font-display text-3xl font-semibold">Want this for your academy?</h2>
          <p className="mx-auto max-w-2xl text-muted">Start with a free audit. We'll ship a prioritized fix list in 48 hours.</p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link
              href="/audit"
              className="inline-flex h-12 items-center justify-center rounded-md bg-accent px-6 text-sm font-medium text-bg shadow-soft transition hover:-translate-y-0.5 hover:bg-accent/90"
            >
              Get my free audit
            </Link>
            <Link
              href="/book/founder/discovery-call"
              className="inline-flex h-12 items-center justify-center rounded-md border border-border bg-transparent px-6 text-sm font-medium text-fg transition hover:bg-accent-soft"
            >
              Book a discovery call
            </Link>
          </div>
        </Container>
      </Section>
    </main>
  );
}
