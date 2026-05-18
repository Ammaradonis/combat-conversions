import { notFound } from "next/navigation";
import Link from "next/link";

import type { Metadata } from "next";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  Badge,
  Container,
  HeroFrame,
  NicheBadge,
  Section,
} from "@cc/ui";

import { RelatedProjects } from "@/components/marketing/related-projects";
import { getDemoProjectsByNiche } from "@/lib/content/demo-projects";
import { NICHES, getNicheByRoute } from "@/lib/content/niches";

type Params = { niche: string };

export async function generateStaticParams(): Promise<Params[]> {
  return NICHES.map((n) => ({ niche: n.routeSegment }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { niche: nicheSegment } = await params;
  const niche = getNicheByRoute(nicheSegment);
  if (!niche) return { title: "Service not found" };
  return {
    title: niche.title,
    description: niche.hero.sub,
    alternates: { canonical: `/services/${niche.routeSegment}` },
    openGraph: {
      title: niche.title,
      description: niche.hero.sub,
      url: `/services/${niche.routeSegment}`,
      images: [`/api/og/service?niche=${niche.slug}`],
    },
  };
}

export default async function NicheServicePage({ params }: { params: Promise<Params> }) {
  const { niche: nicheSegment } = await params;
  const niche = getNicheByRoute(nicheSegment);
  if (!niche) notFound();
  const studies = getDemoProjectsByNiche(niche.payloadKey).slice(0, 3);

  const serviceLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    serviceType: niche.title,
    provider: { "@type": "Organization", name: "Combat Conversions" },
    areaServed: { "@type": "Place", name: "United States" },
    description: niche.hero.sub,
  };

  const faqLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: niche.faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };

  return (
    <main>
      <script type="application/ld+json" suppressHydrationWarning dangerouslySetInnerHTML={{ __html: JSON.stringify([serviceLd, faqLd]) }} />

      <HeroFrame className="min-h-[58dvh]">
        <Container className="relative z-10 grid min-h-[58dvh] content-center gap-5 py-20">
          <NicheBadge>{niche.hero.eyebrow}</NicheBadge>
          <h1 className="max-w-4xl font-display text-5xl font-semibold leading-none md:text-7xl">{niche.hero.headline}</h1>
          <p className="max-w-3xl text-lg leading-8 text-muted">{niche.hero.sub}</p>
          <div className="flex flex-wrap items-center gap-3">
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
      </HeroFrame>

      <Section className="py-14">
        <Container className="grid gap-10 lg:grid-cols-2">
          <div className="grid gap-5">
            <h2 className="font-display text-3xl font-semibold">What's broken on most {niche.shortLabel} sites</h2>
            <ul className="grid gap-3">
              {niche.painPoints.map((point) => (
                <li key={point} className="flex items-start gap-3 rounded-md border border-border bg-bg p-4 shadow-soft">
                  <span className="mt-1 size-2 shrink-0 rounded-full bg-oxblood" />
                  <span className="text-sm text-fg">{point}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="grid gap-5">
            <h2 className="font-display text-3xl font-semibold">What dojo owners get</h2>
            <ul className="grid gap-3">
              {niche.outcomes.map((outcome) => (
                <li key={outcome} className="flex items-start gap-3 rounded-md border border-border bg-bg p-4 shadow-soft">
                  <span className="mt-1 size-2 shrink-0 rounded-full bg-accent" />
                  <span className="text-sm text-fg">{outcome}</span>
                </li>
              ))}
            </ul>
          </div>
        </Container>
      </Section>

      {studies.length > 0 ? (
        <Section className="bg-accent-soft/30 py-14">
          <Container className="grid gap-6">
            <h2 className="font-display text-3xl font-semibold">Case studies — {niche.title}</h2>
            <RelatedProjects projects={studies} heading="" />
          </Container>
        </Section>
      ) : (
        <Section className="py-14">
          <Container className="rounded-md border border-dashed border-border p-10 text-center text-sm text-muted">
            New {niche.shortLabel} engagements ship to the portfolio as they launch.
            <br />
            <Link href="/work" className="text-accent underline">Browse all case studies</Link>
          </Container>
        </Section>
      )}

      <Section className="py-14">
        <Container className="grid gap-6">
          <h2 className="font-display text-3xl font-semibold">Process snapshot</h2>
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
          <p className="text-sm text-muted">
            See the <Link href="/process" className="text-accent underline">full process page</Link> for the GSAP-pinned timeline.
          </p>
        </Container>
      </Section>

      <Section className="bg-accent-soft/30 py-14">
        <Container className="grid gap-6">
          <h2 className="font-display text-3xl font-semibold">{niche.title} — FAQ</h2>
          <Accordion>
            {niche.faqs.map((faq) => (
              <AccordionItem key={faq.q}>
                <AccordionTrigger>{faq.q}</AccordionTrigger>
                <AccordionContent>{faq.a}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </Container>
      </Section>

      <Section className="py-14">
        <Container className="grid gap-6 rounded-md border border-border bg-bg p-8 text-center shadow-soft md:p-12">
          <Badge variant="secondary" className="mx-auto w-fit">Free for {niche.shortLabel} academies</Badge>
          <h2 className="font-display text-3xl font-semibold">See the audit your site needs</h2>
          <p className="mx-auto max-w-2xl text-muted">We'll ship the prioritized fix list in 48 hours. No call, no commitment.</p>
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
