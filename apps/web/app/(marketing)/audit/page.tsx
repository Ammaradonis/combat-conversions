import type { Metadata } from "next";

import Link from "next/link";

import { Container, HeroFrame, Section } from "@cc/ui";

import { AuditForm } from "@/components/marketing/audit-form";
import { OFFER_KITS } from "@/lib/content/offer-kits";

export const metadata: Metadata = {
  title: "Free martial-arts website audit",
  description: "We audit your site and ship the prioritized fix list in 48 hours. Free for academy owners.",
  alternates: { canonical: "/audit" },
};

type SearchParams = Promise<{ kit?: string }>;

export default async function AuditLandingPage({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;
  const activeKits = OFFER_KITS.filter((k) => k.status === "active").slice(0, 3);
  return (
    <main>
      <HeroFrame className="min-h-[58dvh]">
        <Container className="relative z-10 grid min-h-[58dvh] content-center gap-5 py-20">
          <p className="text-sm font-medium text-accent">Free audit</p>
          <h1 className="max-w-4xl font-display text-5xl font-semibold leading-none md:text-7xl">
            Where is your trial flow leaking?
          </h1>
          <p className="max-w-2xl text-lg leading-8 text-muted">
            Drop your URL. We'll measure mobile speed, trial-flow friction, trust signal placement, and CTA visibility,
            then ship a prioritized fix list within 48 hours.
          </p>
          <AuditForm defaultKitSlug={sp.kit} />
        </Container>
      </HeroFrame>
      <Section className="py-14">
        <Container className="grid gap-6">
          <h2 className="font-display text-3xl font-semibold">Audit packages</h2>
          <p className="max-w-2xl text-sm text-muted">
            Pick the framing closest to what you actually need. Each kit ships with its own follow-up email and a
            tailored audit prompt.
          </p>
          <div className="grid gap-4 md:grid-cols-3">
            {activeKits.map((kit) => (
              <div key={kit.slug} className="grid gap-3 rounded-md border border-border bg-bg p-5 shadow-soft">
                <span className="text-xs font-medium uppercase tracking-wide text-accent">{kit.heroCopy.eyebrow}</span>
                <h3 className="font-display text-lg font-semibold leading-tight">{kit.heroCopy.headline}</h3>
                <p className="text-sm text-muted">{kit.heroCopy.sub}</p>
                <Link
                  href={`/audit?kit=${kit.slug}`}
                  className="inline-flex h-10 w-fit items-center justify-center rounded-md border border-border px-4 text-xs font-medium hover:bg-accent-soft"
                >
                  {kit.ctaCopy}
                </Link>
              </div>
            ))}
          </div>
        </Container>
      </Section>
    </main>
  );
}
