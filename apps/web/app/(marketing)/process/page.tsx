import type { Metadata } from "next";

import Link from "next/link";

import { Container, HeroFrame, Section } from "@cc/ui";

import { ProcessTimeline } from "@/components/marketing/process-timeline";

export const metadata: Metadata = {
  title: "Process — how we ship a martial-arts academy revamp",
  description: "5 steps from discovery to launch, with a 90-day post-launch optimization queue.",
  alternates: { canonical: "/process" },
};

export default function ProcessPage() {
  return (
    <main>
      <HeroFrame className="min-h-[48dvh]">
        <Container className="relative z-10 grid min-h-[48dvh] content-center gap-4 py-20">
          <p className="text-sm font-medium text-accent">How we work</p>
          <h1 className="max-w-4xl font-display text-5xl font-semibold leading-none md:text-7xl">5 steps. 4–8 weeks. Ship.</h1>
          <p className="max-w-2xl text-lg leading-8 text-muted">
            Discovery, audit, design, build, launch — followed by a 90-day post-launch optimization queue where the
            conversion lift actually compounds.
          </p>
        </Container>
      </HeroFrame>
      <Section className="py-14">
        <Container>
          <ProcessTimeline />
        </Container>
      </Section>
      <Section className="bg-accent-soft/30 py-14">
        <Container className="grid gap-6 rounded-md border border-border bg-bg p-8 text-center shadow-soft md:p-12">
          <h2 className="font-display text-3xl font-semibold">Ready to start?</h2>
          <p className="mx-auto max-w-2xl text-muted">Free audit first. We'll ship the fix list in 48 hours.</p>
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
