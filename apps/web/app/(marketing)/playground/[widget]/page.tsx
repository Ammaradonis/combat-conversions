import { notFound } from "next/navigation";
import Link from "next/link";

import type { Metadata } from "next";

import { Container, HeroFrame, Section } from "@cc/ui";

import {
  BeltTrackerWidget,
  BookingFlowWidget,
  ClassScheduleWidget,
  MemberPortalWidget,
  ParentCommSmsWidget,
  TrialFunnelCalculator,
} from "@/components/marketing/playground-widgets";

type Params = { widget: string };

const WIDGETS: Record<
  string,
  { title: string; description: string; render: () => React.ReactNode }
> = {
  "class-schedule": {
    title: "Class schedule grid",
    description: "Timeline by day with discipline filter. Click a discipline tag to filter; URL state and persistence wire up in the production build.",
    render: () => <ClassScheduleWidget />,
  },
  "trial-funnel-calculator": {
    title: "Intro-offer funnel calculator",
    description: "Estimate annual revenue lift if you doubled trial conversion. Adjust the inputs; the math updates live.",
    render: () => <TrialFunnelCalculator />,
  },
  "belt-tracker": {
    title: "Belt tracking preview",
    description: "Visual belt progression for parents. The slider mirrors what members see inside their member portal.",
    render: () => <BeltTrackerWidget />,
  },
  "parent-comm-sms": {
    title: "Parent comm SMS preview",
    description: "7-day and 24-hour belt-test reminders. The pattern that moves attendance from 65% to 92%.",
    render: () => <ParentCommSmsWidget />,
  },
  "booking-flow": {
    title: "Online booking flow",
    description: "3-step Combat Calendar trial booking. Two taps and a confirmation — that's the entire flow.",
    render: () => <BookingFlowWidget />,
  },
  "member-portal": {
    title: "Member portal preview",
    description: "What members see after enrolling. A mocked dashboard that shows next class, belt test, and class goal.",
    render: () => <MemberPortalWidget />,
  },
};

export async function generateStaticParams(): Promise<Params[]> {
  return Object.keys(WIDGETS).map((widget) => ({ widget }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { widget: slug } = await params;
  const widget = WIDGETS[slug];
  if (!widget) return { title: "Widget not found" };
  return {
    title: `${widget.title} — Playground`,
    description: widget.description,
    alternates: { canonical: `/playground/${slug}` },
  };
}

export default async function PlaygroundWidgetPage({ params }: { params: Promise<Params> }) {
  const { widget: slug } = await params;
  const widget = WIDGETS[slug];
  if (!widget) notFound();

  return (
    <main>
      <HeroFrame className="min-h-[40dvh]">
        <Container className="relative z-10 grid min-h-[40dvh] content-center gap-4 py-20">
          <nav aria-label="breadcrumb" className="flex items-center gap-1.5 text-xs text-muted">
            <Link href="/playground" className="hover:text-fg">Playground</Link>
            <span aria-hidden>/</span>
            <span className="text-fg">{widget.title}</span>
          </nav>
          <h1 className="max-w-4xl font-display text-4xl font-semibold leading-tight md:text-6xl">{widget.title}</h1>
          <p className="max-w-3xl text-base text-muted">{widget.description}</p>
        </Container>
      </HeroFrame>
      <Section className="py-14">
        <Container size="narrow">{widget.render()}</Container>
      </Section>
    </main>
  );
}
