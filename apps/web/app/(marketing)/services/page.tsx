import type { Metadata } from "next";

import Link from "next/link";

import { Badge, Card, CardContent, Container, HeroFrame, Section } from "@cc/ui";
import { ArrowUpRight } from "lucide-react";

import { NICHES } from "@/lib/content/niches";

export const metadata: Metadata = {
  title: "Services — by martial-arts niche",
  description:
    "BJJ, MMA, Muay Thai, Krav Maga, Karate, Kickboxing, Taekwondo, multi-discipline academies — each gets a website built around how their specific audience actually decides to train.",
  alternates: { canonical: "/services" },
};

export default function ServicesIndexPage() {
  return (
    <main>
      <HeroFrame className="min-h-[48dvh]">
        <Container className="relative z-10 grid min-h-[48dvh] content-center gap-4 py-20">
          <p className="text-sm font-medium text-accent">Services</p>
          <h1 className="max-w-4xl font-display text-5xl font-semibold leading-none md:text-7xl">
            One specialty: martial-arts academies.
          </h1>
          <p className="max-w-2xl text-lg leading-8 text-muted">
            We do not build for restaurants, dentists, or law firms. Eight focused practices, each tuned to the
            conversion patterns of a specific niche.
          </p>
        </Container>
      </HeroFrame>
      <Section className="py-14">
        <Container>
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {NICHES.map((niche) => (
              <Link key={niche.slug} href={`/services/${niche.routeSegment}`} className="group">
                <Card className="h-full overflow-hidden transition group-hover:-translate-y-0.5 group-hover:shadow-overlay">
                  <CardContent className="grid gap-4 p-6">
                    <div className="flex items-baseline justify-between gap-3">
                      <Badge variant="secondary">{niche.shortLabel}</Badge>
                      <ArrowUpRight className="size-4 text-muted transition group-hover:text-accent" />
                    </div>
                    <h2 className="font-display text-2xl font-semibold leading-tight">{niche.title}</h2>
                    <p className="text-sm text-muted">{niche.hero.headline}</p>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </Container>
      </Section>
    </main>
  );
}
