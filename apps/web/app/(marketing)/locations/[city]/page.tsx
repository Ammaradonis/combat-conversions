import { notFound } from "next/navigation";
import Link from "next/link";

import type { Metadata } from "next";

import { Container, HeroFrame, NicheBadge, Section } from "@cc/ui";

import { RelatedProjects } from "@/components/marketing/related-projects";
import { CITIES, getCityBySlug } from "@/lib/content/cities";
import { DEMO_PROJECTS } from "@/lib/content/demo-projects";
import { NICHES } from "@/lib/content/niches";

type Params = { city: string };

export async function generateStaticParams(): Promise<Params[]> {
  return CITIES.map((c) => ({ city: c.slug }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { city: citySlug } = await params;
  const city = getCityBySlug(citySlug);
  if (!city) return { title: "Location not found" };
  return {
    title: `Martial arts website design in ${city.name}, ${city.region}`,
    description: `${city.blurb.split(".")[0]}.`,
    alternates: { canonical: `/locations/${city.slug}` },
  };
}

export default async function LocationPage({ params }: { params: Promise<Params> }) {
  const { city: citySlug } = await params;
  const city = getCityBySlug(citySlug);
  if (!city) notFound();
  const local = DEMO_PROJECTS.filter((p) => p.clientLocation.startsWith(city.name));

  const localLd = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name: `Combat Conversions — ${city.name}`,
    address: { "@type": "PostalAddress", addressLocality: city.name, addressRegion: city.region, addressCountry: city.country },
    geo: { "@type": "GeoCoordinates", latitude: city.geo.lat, longitude: city.geo.lon },
  };

  return (
    <main>
      <script type="application/ld+json" suppressHydrationWarning dangerouslySetInnerHTML={{ __html: JSON.stringify(localLd) }} />
      <HeroFrame className="min-h-[48dvh]">
        <Container className="relative z-10 grid min-h-[48dvh] content-center gap-4 py-20">
          <NicheBadge>{city.name}, {city.region}</NicheBadge>
          <h1 className="max-w-4xl font-display text-5xl font-semibold leading-none md:text-7xl">
            Martial arts websites for {city.name}
          </h1>
          <p className="max-w-2xl text-lg leading-8 text-muted">{city.blurb}</p>
        </Container>
      </HeroFrame>
      {local.length > 0 ? (
        <Section className="py-14">
          <Container>
            <RelatedProjects projects={local.slice(0, 3)} heading={`${city.name} academies we ship for`} />
          </Container>
        </Section>
      ) : null}
      <Section className="py-14">
        <Container className="grid gap-4">
          <h2 className="font-display text-2xl font-semibold">Specialties available in {city.name}</h2>
          <ul className="grid gap-2 md:grid-cols-2 lg:grid-cols-4">
            {NICHES.map((niche) => (
              <li key={niche.slug}>
                <Link
                  href={`/services/${niche.routeSegment}/${city.slug}`}
                  className="block rounded-md border border-border bg-bg p-3 text-sm hover:bg-accent-soft"
                >
                  {niche.title} in {city.name}
                </Link>
              </li>
            ))}
          </ul>
        </Container>
      </Section>
    </main>
  );
}
