import type { Metadata } from "next";

import { Container, HeroFrame, Section } from "@cc/ui";

export const metadata: Metadata = {
  title: "Terms of service",
  description: "Combat Conversions terms of service.",
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  return (
    <main>
      <HeroFrame className="min-h-[36dvh]">
        <Container className="relative z-10 grid min-h-[36dvh] content-center gap-4 py-16">
          <p className="text-sm font-medium text-accent">Legal</p>
          <h1 className="font-display text-4xl font-semibold leading-tight md:text-6xl">Terms of service.</h1>
        </Container>
      </HeroFrame>
      <Section className="py-14">
        <Container size="narrow" className="grid gap-6 text-base leading-7 text-fg/90">
          <p>
            These terms govern your use of combatconversions.online and our services. By using the site you agree to
            them — if you don't, please don't.
          </p>
          <h2 className="font-display text-2xl font-semibold">Audits and reports</h2>
          <p>
            Audit reports are conservative estimates based on automated analysis and benchmark coefficients. They are
            not binding financial promises.
          </p>
          <h2 className="font-display text-2xl font-semibold">Bookings</h2>
          <p>
            Discovery calls are free. You may cancel or reschedule any booking via the link in the confirmation email
            up to one hour before the slot.
          </p>
          <h2 className="font-display text-2xl font-semibold">Acceptable use</h2>
          <p>
            Do not abuse the audit endpoint to scan sites you do not own. Do not attempt to bypass rate limits.
          </p>
          <h2 className="font-display text-2xl font-semibold">Liability</h2>
          <p>
            Combat Conversions provides the site &ldquo;as is&rdquo; without warranty. Our liability is limited to the
            fees paid (if any) in the 30 days preceding any claim.
          </p>
          <h2 className="font-display text-2xl font-semibold">Governing law</h2>
          <p>State of California, United States.</p>
        </Container>
      </Section>
    </main>
  );
}
