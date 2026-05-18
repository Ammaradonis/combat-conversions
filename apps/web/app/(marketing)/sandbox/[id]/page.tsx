import Link from "next/link";

import type { Metadata } from "next";

import { Badge, Container, HeroFrame, Section } from "@cc/ui";

import { SandboxVariants } from "@/components/marketing/sandbox-variants";

type Params = { id: string };
type SearchParams = Promise<{ niche?: string }>;

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { id } = await params;
  return {
    title: `Sandbox · ${id}`,
    robots: { index: false, follow: false },
  };
}

export default async function SandboxPage({
  params,
  searchParams,
}: {
  params: Promise<Params>;
  searchParams: SearchParams;
}) {
  const { id } = await params;
  const sp = await searchParams;
  const niche = sp.niche ?? "bjj";
  return (
    <main>
      <HeroFrame className="min-h-[40dvh]">
        <Container className="relative z-10 grid min-h-[40dvh] content-center gap-4 py-20">
          <Badge variant="secondary">Sandbox · {id}</Badge>
          <h1 className="font-display text-4xl font-semibold leading-tight md:text-6xl">
            Try the variants.
          </h1>
          <p className="max-w-2xl text-base text-muted">
            Sandbox variants are scoped to the highest-leverage components (hero, schedule, CTA). Pick the ones that
            feel right — we'll roll preferences into the proposal.
          </p>
        </Container>
      </HeroFrame>
      <Section className="py-14">
        <Container className="grid gap-6">
          <SandboxVariants sandboxId={id} niche={niche} />
        </Container>
      </Section>
      <Section className="py-14">
        <Container className="grid gap-6 rounded-md border border-border bg-bg p-8 text-center shadow-soft md:p-12">
          <h2 className="font-display text-3xl font-semibold">Ready to build it for real?</h2>
          <p className="mx-auto max-w-2xl text-muted">
            Sandbox preferences feed straight into the proposal. Book a call to walk through the rebuild.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link
              href="/book/founder/discovery-call"
              className="inline-flex h-12 items-center justify-center rounded-md bg-accent px-6 text-sm font-medium text-bg shadow-soft transition hover:-translate-y-0.5"
            >
              Book a discovery call
            </Link>
            <Link
              href={`/audit/${id}`}
              className="inline-flex h-12 items-center justify-center rounded-md border border-border bg-transparent px-6 text-sm font-medium text-fg transition hover:bg-accent-soft"
            >
              Back to audit
            </Link>
          </div>
        </Container>
      </Section>
    </main>
  );
}
