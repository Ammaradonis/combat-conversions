import type { Metadata } from "next";

import Link from "next/link";

import { Container, HeroFrame, Section } from "@cc/ui";

export const metadata: Metadata = {
  title: "About — Combat Conversions",
  description: "Founder story, methodology, and why one specialty beats a generalist agency for martial-arts academies.",
  alternates: { canonical: "/about" },
};

const TIMELINE = [
  { year: "2015", event: "First martial arts academy website rebuild — local BJJ academy, tripled trial signups in 60 days." },
  { year: "2018", event: "Specialized exclusively in martial arts after seeing identical conversion patterns across 12 niche rebuilds." },
  { year: "2021", event: "Built Combat Calendar to replace per-academy booking integrations after the 8th time we had to wrap a legacy widget." },
  { year: "2023", event: "Launched the live before/after comparator — the first portfolio in the industry where prospects drag the divider themselves." },
  { year: "2024", event: "Combat CRM and Combat Calendar combined into the platform every Combat Conversions academy ships on." },
  { year: "2025", event: "Programmatic SEO + per-niche benchmarks + Dojo Pulse aggregate data published as the Martial Arts Benchmark Index." },
];

export default function AboutPage() {
  return (
    <main>
      <HeroFrame className="min-h-[48dvh]">
        <Container className="relative z-10 grid min-h-[48dvh] content-center gap-4 py-20">
          <p className="text-sm font-medium text-accent">About</p>
          <h1 className="max-w-4xl font-display text-5xl font-semibold leading-none md:text-7xl">
            One specialty. Ten years. Hundreds of trials saved per month.
          </h1>
          <p className="max-w-2xl text-lg leading-8 text-muted">
            We rebuild martial-arts academy websites and prove the lift with a draggable before/after. We don't take
            clients outside the niche.
          </p>
        </Container>
      </HeroFrame>
      <Section className="py-14">
        <Container className="grid gap-12 lg:grid-cols-[1.4fr_1fr]">
          <article className="grid gap-5 text-base leading-7 text-fg/85">
            <p>
              Combat Conversions started with one BJJ academy rebuild in 2015. The owner had a great gym, strong
              reviews, and a website that was actively losing him beginners. We rebuilt the site around the trial-class
              booking flow — and the next 60 days, his signups tripled.
            </p>
            <p>
              We replicated the pattern across 12 niche academies before specializing entirely. By 2018 we had stopped
              taking work outside martial arts: the conversion patterns are too specific, and the depth of experience
              compounds too quickly.
            </p>
            <p>
              Today we ship sites for BJJ academies, MMA gyms, Muay Thai schools, Krav Maga, Karate, Kickboxing, TKD,
              and multi-discipline academies. Every site we launch is in the public portfolio with a live before/after
              comparator. No screenshots, no video, no GIF. Both sides are real.
            </p>
            <p>
              We are based in San Diego and work with academies across North America. We don't pitch — we audit. If your
              site has a leaking trial path, we'll tell you exactly where it leaks and what to do about it, before any
              engagement.
            </p>
          </article>
          <aside className="grid gap-3">
            <h2 className="font-display text-2xl font-semibold">Timeline</h2>
            <ol className="grid gap-3">
              {TIMELINE.map((entry) => (
                <li key={entry.year} className="grid grid-cols-[64px_1fr] gap-3 rounded-md border border-border bg-bg p-4 shadow-soft">
                  <span className="font-mono text-sm font-semibold text-accent">{entry.year}</span>
                  <span className="text-sm text-fg">{entry.event}</span>
                </li>
              ))}
            </ol>
          </aside>
        </Container>
      </Section>
      <Section className="bg-accent-soft/30 py-14">
        <Container className="grid gap-6 rounded-md border border-border bg-bg p-8 text-center shadow-soft md:p-12">
          <h2 className="font-display text-3xl font-semibold">Want to work together?</h2>
          <p className="mx-auto max-w-2xl text-muted">Audit first. We'll prove the lift before we ask for an engagement.</p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link href="/audit" className="inline-flex h-12 items-center justify-center rounded-md bg-accent px-6 text-sm font-medium text-bg shadow-soft transition hover:-translate-y-0.5 hover:bg-accent/90">Get my free audit</Link>
            <Link href="/contact" className="inline-flex h-12 items-center justify-center rounded-md border border-border bg-transparent px-6 text-sm font-medium text-fg transition hover:bg-accent-soft">Contact</Link>
          </div>
        </Container>
      </Section>
    </main>
  );
}
