import type { Metadata } from "next";

import { Container, HeroFrame, Section } from "@cc/ui";

import { DsarPortalForm } from "@/components/privacy/dsar-portal-form";

export const metadata: Metadata = {
  title: "Data request",
  description: "Export, delete, or restrict processing of your Combat Conversions data.",
  alternates: { canonical: "/privacy/data-request" },
  robots: { index: false, follow: false },
};

export default function DataRequestPage() {
  return (
    <main>
      <HeroFrame className="min-h-[36dvh]">
        <Container className="relative z-10 grid min-h-[36dvh] content-center gap-4 py-16">
          <p className="text-sm font-medium text-accent">DSAR portal</p>
          <h1 className="max-w-4xl font-display text-4xl font-semibold leading-tight md:text-6xl">Your data, your call.</h1>
          <p className="max-w-2xl text-base text-muted">
            Verify your email, then export, delete, or restrict processing of every row tied to you. Fully automated,
            no manual steps, no waiting on us.
          </p>
        </Container>
      </HeroFrame>
      <Section className="py-14">
        <Container size="narrow">
          <DsarPortalForm />
        </Container>
      </Section>
    </main>
  );
}
