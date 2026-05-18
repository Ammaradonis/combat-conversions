import Link from "next/link";

import {
  AnimatedBeam,
  BackgroundBeams,
  Comparator,
  Container,
  FluidGlassShader,
  HeroFrame,
  MarqueeBeam,
  MetricCard,
  NicheBadge,
  Section,
  Stat,
  TechChip,
  TextReveal,
  WordRotate,
} from "@cc/ui";

import { RelatedProjects } from "@/components/marketing/related-projects";
import { DEMO_PROJECTS } from "@/lib/content/demo-projects";
import { NICHES } from "@/lib/content/niches";
import { resolveHomepageVariant } from "@/lib/edge-personalization";

const primaryLink =
  "inline-flex h-12 items-center justify-center rounded-md bg-accent px-6 text-sm font-medium text-bg shadow-soft transition hover:-translate-y-0.5 hover:bg-accent/90";
const secondaryLink =
  "inline-flex h-12 items-center justify-center rounded-md border border-border bg-transparent px-6 text-sm font-medium text-fg transition hover:bg-accent-soft";

export default async function HomePage() {
  const variant = await resolveHomepageVariant();
  const featuredProject =
    DEMO_PROJECTS.find((p) => p.niche === variant.niche && p.featured) ??
    DEMO_PROJECTS.find((p) => p.featured) ??
    DEMO_PROJECTS[0]!;
  const orderedFeatured = variant.featuredOrder
    .map((niche) => DEMO_PROJECTS.find((p) => p.niche === niche && p.featured))
    .filter((p): p is (typeof DEMO_PROJECTS)[number] => Boolean(p))
    .slice(0, 3);

  return (
    <main data-variant={variant.cacheKey}>
      <HeroFrame className="min-h-[88dvh]">
        <FluidGlassShader />
        <BackgroundBeams />
        <Container className="relative z-10 grid min-h-[88dvh] items-center gap-10 pb-16 pt-20 lg:grid-cols-[0.9fr_1.1fr]">
          <div>
            <NicheBadge>Martial arts website revamps</NicheBadge>
            <h1 className="mt-6 max-w-3xl font-display text-5xl font-semibold leading-none md:text-7xl">
              Combat Conversions
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-8 text-muted">
              {variant.niche ? variant.heroSub : (
                <>
                  Live before/after portfolio for{" "}
                  <WordRotate words={["BJJ academies", "MMA gyms", "Muay Thai schools", "Karate dojos"]} /> that lets
                  prospects drag the divider themselves.
                </>
              )}
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link className={primaryLink} href="/audit">
                Get my free audit
              </Link>
              <Link className={secondaryLink} href="/work">
                See the work
              </Link>
            </div>
            <div className="mt-8 flex flex-wrap gap-2">
              <TechChip label="Live iframe comparator" />
              <TechChip label="Custom booking" />
              <TechChip label="Owned CRM" />
            </div>
          </div>
          <div className="relative">
            <Comparator
              projectId={featuredProject.slug}
              projectName={featuredProject.clientName}
              beforeHtml={featuredProject.oldHtml}
              afterHtml={featuredProject.newHtml}
            />
            <Link href={`/work/${featuredProject.slug}`} className="mt-4 inline-flex text-sm text-accent underline">
              Open case study: {featuredProject.clientName} →
            </Link>
          </div>
        </Container>
      </HeroFrame>

      <MarqueeBeam items={NICHES.map((n) => n.shortLabel)} />

      <Section className="py-16">
        <Container className="grid gap-8">
          <div className="grid gap-6 md:grid-cols-4">
            <Stat value={95} suffix="+" label="launch Lighthouse floor" />
            <Stat value={42} suffix="%" label="conversion lift target" />
            <Stat value={0} label="booking SaaS seats" />
            <Stat value={DEMO_PROJECTS.length} label="case studies in portfolio" />
          </div>
          <AnimatedBeam />
          <div className="grid gap-4 md:grid-cols-3">
            <MetricCard label="Discovery path" perf={98} a11y={97} bestPractices={100} seo={96} />
            <MetricCard label="Mobile trial flow" perf={96} a11y={98} bestPractices={99} seo={97} />
            <MetricCard label="Live comparator" perf={95} a11y={96} bestPractices={98} seo={95} />
          </div>
          <p className="max-w-2xl text-sm leading-6 text-muted">
            <TextReveal>
              The build prioritizes the parts academy owners actually feel: mobile speed, a clear trial path, and a
              portfolio that shows real deployed sites instead of static screenshots.
            </TextReveal>
          </p>
        </Container>
      </Section>

      {orderedFeatured.length > 0 ? (
        <Section className="bg-accent-soft/30 py-16">
          <Container className="grid gap-6">
            <header className="grid gap-2">
              <h2 className="font-display text-3xl font-semibold">Featured revamps</h2>
              <p className="text-sm text-muted">
                {variant.niche ? `Ordered for ${variant.niche.toUpperCase()} traffic.` : "Most recent shipped builds with live comparators."}
              </p>
            </header>
            <RelatedProjects projects={orderedFeatured} heading="" />
          </Container>
        </Section>
      ) : null}

      <Section className="py-16">
        <Container className="grid gap-4">
          <h2 className="font-display text-3xl font-semibold">Eight niches, one specialty</h2>
          <p className="max-w-2xl text-sm text-muted">
            Each niche has its own conversion patterns. We build for academy owners, not for everyone.
          </p>
          <ul className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
            {NICHES.map((niche) => (
              <li key={niche.slug}>
                <Link
                  href={`/services/${niche.routeSegment}`}
                  className="grid gap-1 rounded-md border border-border bg-bg p-4 shadow-soft transition hover:-translate-y-0.5 hover:shadow-overlay"
                >
                  <span className="font-display text-lg font-semibold">{niche.title}</span>
                  <span className="text-xs text-muted">{niche.hero.eyebrow}</span>
                </Link>
              </li>
            ))}
          </ul>
        </Container>
      </Section>

      <Section className="bg-fg py-16 text-bg">
        <Container className="grid gap-6 text-center">
          <h2 className="font-display text-4xl font-semibold md:text-5xl">Where is your trial flow leaking?</h2>
          <p className="mx-auto max-w-2xl text-bg/70">Free audit. Prioritized fix list in 48 hours. No call required.</p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link href="/audit" className="inline-flex h-12 items-center justify-center rounded-md bg-bg px-6 text-sm font-medium text-fg shadow-soft transition hover:-translate-y-0.5">Get my free audit</Link>
            <Link href="/book/founder/discovery-call" className="inline-flex h-12 items-center justify-center rounded-md border border-bg/40 bg-transparent px-6 text-sm font-medium text-bg transition hover:bg-bg/10">Book a discovery call</Link>
          </div>
        </Container>
      </Section>
    </main>
  );
}
