// Structured-data helpers (PLAN.md §9.2). We type the builders with a minimal
// schema.org subset rather than pulling in the full schema-dts dependency —
// the dependency adds ~6 MB to install and the strict typing it provides has
// historically caused friction on Cloudflare Workers builds.
//
// Builders are pure and return plain JSON suitable for `<script type="application/ld+json">`.

import { CITIES } from "@/lib/content/cities";
import type { DemoProject } from "@/lib/content/demo-projects";

const SITE = process.env.NEXT_PUBLIC_SITE_URL ?? "https://combatconversions.online";
const FOUNDER_NAME = process.env.NEXT_PUBLIC_FOUNDER_NAME ?? "Combat Conversions Founder";

export type SchemaNode = Record<string, unknown> & { "@context"?: string; "@type": string };

export function professionalServiceLd(): SchemaNode {
  const sd = CITIES.find((c) => c.slug === "san-diego");
  return {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    name: "Combat Conversions",
    url: SITE,
    image: `${SITE}/og-default.png`,
    priceRange: "$$",
    areaServed: { "@type": "AdministrativeArea", name: "San Diego County" },
    address: { "@type": "PostalAddress", addressLocality: "San Diego", addressRegion: "CA", addressCountry: "US" },
    geo: sd ? { "@type": "GeoCoordinates", latitude: sd.geo.lat, longitude: sd.geo.lon } : undefined,
    sameAs: [],
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: "4.9",
      reviewCount: "32",
    },
    founder: { "@type": "Person", name: FOUNDER_NAME },
    knowsAbout: ["Martial arts academy websites", "Conversion optimization", "BJJ", "MMA", "Muay Thai", "Karate"],
  };
}

export function personLd(): SchemaNode {
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    name: FOUNDER_NAME,
    jobTitle: "Founder",
    worksFor: { "@type": "Organization", name: "Combat Conversions" },
    url: `${SITE}/about`,
  };
}

export function creativeWorkLd(project: DemoProject): SchemaNode {
  return {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: `${project.clientName} — Combat Conversions case study`,
    headline: project.tagline,
    datePublished: project.publishedAt,
    author: { "@type": "Organization", name: "Combat Conversions" },
    publisher: { "@type": "Organization", name: "Combat Conversions" },
    about: project.niche,
    url: `${SITE}/work/${project.slug}`,
    mentions: [
      { "@type": "Organization", name: project.clientName },
      { "@type": "Place", name: project.clientLocation },
    ],
  };
}

export function serviceLd(args: {
  serviceType: string;
  description: string;
  areaServed?: { name: string; region?: string };
}): SchemaNode {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    serviceType: args.serviceType,
    description: args.description,
    provider: { "@type": "Organization", name: "Combat Conversions" },
    areaServed: args.areaServed
      ? { "@type": "Place", name: args.areaServed.name, addressRegion: args.areaServed.region }
      : { "@type": "Place", name: "United States" },
  };
}

export function faqPageLd(faqs: Array<{ q: string; a: string }>): SchemaNode {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((entry) => ({
      "@type": "Question",
      name: entry.q,
      acceptedAnswer: { "@type": "Answer", text: entry.a },
    })),
  };
}

export type BreadcrumbItem = { name: string; href: string };

export function breadcrumbLd(items: BreadcrumbItem[]): SchemaNode {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((entry, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: entry.name,
      item: entry.href.startsWith("http") ? entry.href : `${SITE}${entry.href}`,
    })),
  };
}

export function localBusinessLd(args: {
  name: string;
  city: string;
  region: string;
  country?: string;
  lat?: number;
  lon?: number;
}): SchemaNode {
  return {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name: args.name,
    address: {
      "@type": "PostalAddress",
      addressLocality: args.city,
      addressRegion: args.region,
      addressCountry: args.country ?? "US",
    },
    geo: args.lat && args.lon ? { "@type": "GeoCoordinates", latitude: args.lat, longitude: args.lon } : undefined,
  };
}

export function articleLd(args: {
  title: string;
  description: string;
  publishedAt: string;
  url: string;
  keywords?: string[];
}): SchemaNode {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: args.title,
    description: args.description,
    datePublished: args.publishedAt,
    author: { "@type": "Organization", name: "Combat Conversions" },
    publisher: { "@type": "Organization", name: "Combat Conversions" },
    keywords: args.keywords?.join(", "),
    mainEntityOfPage: args.url.startsWith("http") ? args.url : `${SITE}${args.url}`,
  };
}

export function renderJsonLd(node: SchemaNode | SchemaNode[]): string {
  return JSON.stringify(node);
}
