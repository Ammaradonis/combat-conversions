import type { Metadata } from "next";

import Link from "next/link";

import { Container, HeroFrame, Input, Section, Textarea } from "@cc/ui";

export const metadata: Metadata = {
  title: "Contact — Combat Conversions",
  description: "San Diego based. We respond to academy owners directly, usually within 24 hours.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <main>
      <HeroFrame className="min-h-[44dvh]">
        <Container className="relative z-10 grid min-h-[44dvh] content-center gap-4 py-20">
          <p className="text-sm font-medium text-accent">Contact</p>
          <h1 className="max-w-4xl font-display text-5xl font-semibold leading-none md:text-7xl">Get in touch.</h1>
          <p className="max-w-2xl text-lg leading-8 text-muted">
            Email is the fastest path. If you'd rather talk, the discovery-call booking is also free.
          </p>
        </Container>
      </HeroFrame>
      <Section className="py-14">
        <Container className="grid gap-10 md:grid-cols-2">
          <form
            action="/api/leads"
            method="POST"
            className="grid gap-4 rounded-md border border-border bg-bg p-6 shadow-soft"
          >
            <label className="grid gap-2">
              <span className="text-sm font-medium">Your name</span>
              <Input name="name" required autoComplete="name" />
            </label>
            <label className="grid gap-2">
              <span className="text-sm font-medium">Email</span>
              <Input name="email" type="email" required autoComplete="email" />
            </label>
            <label className="grid gap-2">
              <span className="text-sm font-medium">Academy URL (optional)</span>
              <Input name="academyUrl" type="url" autoComplete="url" placeholder="https://..." />
            </label>
            <label className="grid gap-2">
              <span className="text-sm font-medium">What can we help with?</span>
              <Textarea name="message" rows={5} required placeholder="Audit, revamp, booking fix, or something else?" />
            </label>
            <button
              type="submit"
              className="inline-flex h-12 w-fit items-center justify-center rounded-md bg-accent px-6 text-sm font-medium text-bg shadow-soft transition hover:-translate-y-0.5"
            >
              Send
            </button>
          </form>
          <aside className="grid gap-4 self-start">
            <div className="rounded-md border border-border bg-bg p-6 shadow-soft">
              <h2 className="font-display text-xl font-semibold">San Diego, CA</h2>
              <p className="mt-2 text-sm text-muted">We work remote with academies across North America.</p>
              <p className="mt-2 text-sm text-muted">
                Email: <a href="mailto:hi@combatconversions.online" className="text-accent underline">hi@combatconversions.online</a>
              </p>
            </div>
            <div className="rounded-md border border-border bg-bg p-6 shadow-soft">
              <h2 className="font-display text-xl font-semibold">Prefer a call?</h2>
              <p className="mt-2 text-sm text-muted">
                <Link href="/book/founder/discovery-call" className="text-accent underline">
                  Book a free discovery call
                </Link>
                {" "}— 30 min over Combat Calendar.
              </p>
            </div>
            <div className="overflow-hidden rounded-md border border-border bg-bg shadow-soft">
              <div className="aspect-video bg-accent-soft/60 p-6 text-sm text-muted">
                <p className="font-medium">San Diego, CA</p>
                <p className="mt-2">Map embed renders here. We use a privacy-respecting tile provider in production (Mapbox with no analytics).</p>
              </div>
            </div>
          </aside>
        </Container>
      </Section>
    </main>
  );
}
