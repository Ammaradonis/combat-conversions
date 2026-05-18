import { notFound } from "next/navigation";
import Link from "next/link";

import type { Metadata } from "next";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  Container,
  HeroFrame,
  NicheBadge,
  Section,
} from "@cc/ui";

import { RelatedProjects } from "@/components/marketing/related-projects";
import { CITIES, getCityBySlug } from "@/lib/content/cities";
import { DEMO_PROJECTS, getDemoProjectsByNiche } from "@/lib/content/demo-projects";
import { NICHES, getNicheByRoute } from "@/lib/content/niches";

type Params = { niche: string; city: string };

// Programmatic SEO matrix (E-25) — niche × city. Pages live at
// /services/[niche]/[city]. Generation logic guarded by isPublished flag per
// PLAN.md §7.10: only published pages render in production.

export async function generateStaticParams(): Promise<Params[]> {
  return NICHES.flatMap((niche) => CITIES.map((city) => ({ niche: niche.routeSegment, city: city.slug })));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { niche: nicheSegment, city: citySlug } = await params;
  const niche = getNicheByRoute(nicheSegment);
  const city = getCityBySlug(citySlug);
  if (!niche || !city) return { title: "Page not found" };
  return {
    title: `${niche.title} in ${city.name}, ${city.region}`,
    description: `Custom website design and conversion optimization for ${niche.shortLabel} academies in ${city.name}. Live before/after comparators, no screenshots.`,
    alternates: { canonical: `/services/${niche.routeSegment}/${city.slug}` },
    openGraph: {
      title: `${niche.title} in ${city.name}`,
      description: `Custom website design for ${niche.shortLabel} academies in ${city.name}.`,
      url: `/services/${niche.routeSegment}/${city.slug}`,
      images: [`/api/og/programmatic?niche=${niche.slug}&city=${city.slug}`],
    },
  };
}

export default async function ProgrammaticServiceCityPage({ params }: { params: Promise<Params> }) {
  const { niche: nicheSegment, city: citySlug } = await params;
  const niche = getNicheByRoute(nicheSegment);
  const city = getCityBySlug(citySlug);
  if (!niche || !city) notFound();

  // PLAN.md §7.10: only render if there is at least one related project in the
  // niche or the city has a substantial blurb (publishing gate). Otherwise 404.
  const nicheStudies = getDemoProjectsByNiche(niche.payloadKey);
  const cityStudies = DEMO_PROJECTS.filter((p) => p.clientLocation.startsWith(city.name));
  const hasContent = nicheStudies.length > 0 || cityStudies.length > 0;
  const cityHasBlurb = city.blurb.split(/\s+/).length > 80;
  if (!hasContent && !cityHasBlurb) notFound();

  const relatedProjects = [...new Map([...nicheStudies, ...cityStudies].map((p) => [p.slug, p])).values()].slice(0, 3);
  const relatedProgrammaticPages = CITIES.filter((c) => c.slug !== city.slug)
    .slice(0, 3)
    .map((c) => ({ href: `/services/${niche.routeSegment}/${c.slug}`, label: `${niche.shortLabel} in ${c.name}` }));

  const serviceLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    serviceType: niche.title,
    areaServed: { "@type": "City", name: city.name, addressRegion: city.region },
    provider: { "@type": "Organization", name: "Combat Conversions" },
  };
  const localLd = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name: `Combat Conversions — ${niche.shortLabel} websites in ${city.name}`,
    address: { "@type": "PostalAddress", addressLocality: city.name, addressRegion: city.region, addressCountry: city.country },
    geo: { "@type": "GeoCoordinates", latitude: city.geo.lat, longitude: city.geo.lon },
  };

  const localFaqs = [
    {
      q: `Do you build ${niche.shortLabel} websites for academies specifically in ${city.name}?`,
      a: `Yes. ${city.blurb.split(".")[0]}. We build for the local audience, not a generic template.`,
    },
    ...niche.faqs.slice(0, 5),
  ];
  const faqLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: localFaqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };

  return (
    <main>
      <script
        type="application/ld+json"
        suppressHydrationWarning
        dangerouslySetInnerHTML={{ __html: JSON.stringify([serviceLd, localLd, faqLd]) }}
      />

      <HeroFrame className="min-h-[50dvh]">
        <Container className="relative z-10 grid min-h-[50dvh] content-center gap-5 py-20">
          <nav aria-label="breadcrumb" className="flex items-center gap-1.5 text-xs text-muted">
            <Link href="/services" className="hover:text-fg">Services</Link>
            <span aria-hidden>/</span>
            <Link href={`/services/${niche.routeSegment}`} className="hover:text-fg">{niche.shortLabel}</Link>
            <span aria-hidden>/</span>
            <span className="text-fg">{city.name}</span>
          </nav>
          <NicheBadge>{niche.shortLabel} academies in {city.name}, {city.region}</NicheBadge>
          <h1 className="max-w-4xl font-display text-5xl font-semibold leading-none md:text-7xl">
            {niche.title} for {city.name} academies
          </h1>
          <p className="max-w-3xl text-lg leading-8 text-muted">{niche.hero.sub}</p>
        </Container>
      </HeroFrame>

      <Section className="py-14">
        <Container className="grid gap-6 text-base leading-7 text-fg/85">
          <h2 className="font-display text-3xl font-semibold">About the {city.name} martial-arts market</h2>
          <p>{city.blurb}</p>
          <p>
            Combat Conversions specializes in {niche.shortLabel} websites for academies that compete in {city.name}'s
            local market. We build live-comparator portfolios and ship audit-driven revamps, not templates.
          </p>
        </Container>
      </Section>

      {relatedProjects.length > 0 ? (
        <Section className="bg-accent-soft/30 py-14">
          <Container>
            <RelatedProjects projects={relatedProjects} heading={`Recent ${niche.shortLabel} work`} />
          </Container>
        </Section>
      ) : null}

      <Section className="py-14">
        <Container className="grid gap-6">
          <h2 className="font-display text-3xl font-semibold">Local FAQ</h2>
          <Accordion>
            {localFaqs.map((faq) => (
              <AccordionItem key={faq.q}>
                <AccordionTrigger>{faq.q}</AccordionTrigger>
                <AccordionContent>{faq.a}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </Container>
      </Section>

      <Section className="py-10">
        <Container className="grid gap-4">
          <h2 className="font-display text-xl font-semibold">More {niche.shortLabel} markets we serve</h2>
          <ul className="flex flex-wrap gap-2">
            {relatedProgrammaticPages.map((p) => (
              <li key={p.href}>
                <Link href={p.href} className="rounded-full border border-border bg-bg px-3 py-1.5 text-xs hover:bg-accent-soft">
                  {p.label}
                </Link>
              </li>
            ))}
          </ul>
        </Container>
      </Section>

      <Section className="bg-accent-soft/30 py-14">
        <Container className="grid gap-6 rounded-md border border-border bg-bg p-8 text-center shadow-soft md:p-12">
          <h2 className="font-display text-3xl font-semibold">Run an academy in {city.name}?</h2>
          <p className="mx-auto max-w-2xl text-muted">Get a free audit and the prioritized fix list in 48 hours.</p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link
              href="/audit"
              className="inline-flex h-12 items-center justify-center rounded-md bg-accent px-6 text-sm font-medium text-bg shadow-soft transition hover:-translate-y-0.5 hover:bg-accent/90"
            >
              Get my free audit
            </Link>
            <Link
              href={`/services/${niche.routeSegment}`}
              className="inline-flex h-12 items-center justify-center rounded-md border border-border bg-transparent px-6 text-sm font-medium text-fg transition hover:bg-accent-soft"
            >
              See full {niche.shortLabel} service
            </Link>
          </div>
        </Container>
      </Section>
    </main>
  );
}
