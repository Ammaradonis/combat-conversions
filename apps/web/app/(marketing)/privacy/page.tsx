import type { Metadata } from "next";

import Link from "next/link";

import { Container, HeroFrame, Section } from "@cc/ui";

export const metadata: Metadata = {
  title: "Privacy policy",
  description: "How Combat Conversions collects, uses, and protects your data.",
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return (
    <main>
      <HeroFrame className="min-h-[36dvh]">
        <Container className="relative z-10 grid min-h-[36dvh] content-center gap-4 py-16">
          <p className="text-sm font-medium text-accent">Privacy</p>
          <h1 className="max-w-4xl font-display text-4xl font-semibold leading-tight md:text-6xl">Privacy policy.</h1>
          <p className="max-w-2xl text-base text-muted">
            Plain-English summary of what we collect, why, who can see it, and how to request a copy or deletion at any
            time.
          </p>
        </Container>
      </HeroFrame>
      <Section className="py-14">
        <Container size="narrow" className="grid gap-6 text-base leading-7 text-fg/90">
          <h2 className="font-display text-2xl font-semibold">What we collect</h2>
          <ul className="list-disc pl-6 text-sm">
            <li>Form submissions: name, email, academy URL, message — to follow up on inquiries.</li>
            <li>Chat transcripts: when you talk to Sensei — to improve the answers we give.</li>
            <li>Audit metadata: the URL you submit, Lighthouse output, and our written report.</li>
            <li>Anonymous interaction signals (drag ratio, scroll, CTA hovers) — only with your consent.</li>
            <li>Cookies for theme + chat continuity — listed in the cookie banner.</li>
          </ul>

          <h2 className="font-display text-2xl font-semibold">Why we collect it</h2>
          <p>To respond to inquiries, deliver audits, improve conversion, and ship the live before/after portfolio.</p>

          <h2 className="font-display text-2xl font-semibold">Your rights</h2>
          <p>
            You can export, delete, or restrict processing of your data at any time via our{" "}
            <Link href="/privacy/data-request" className="text-accent underline">
              data request portal
            </Link>
            . We respond within 30 days (usually minutes).
          </p>

          <h2 className="font-display text-2xl font-semibold">Children's data (COPPA)</h2>
          <p>
            We do not collect data directly from children under 13. Where booking forms reference a kids' program, the
            parent/guardian acknowledges they are booking on the child's behalf and only the child's first name is
            captured.
          </p>

          <h2 className="font-display text-2xl font-semibold">California residents</h2>
          <p>
            See the footer "Do Not Sell or Share My Information" link to opt out of sharing. We do not sell personal
            information.
          </p>

          <h2 className="font-display text-2xl font-semibold">Contact</h2>
          <p>
            Questions: <a href="mailto:privacy@combatconversions.online" className="text-accent underline">privacy@combatconversions.online</a>
          </p>
        </Container>
      </Section>
    </main>
  );
}
