import type { Metadata } from "next";

import Link from "next/link";

import { Card, CardContent, Container, HeroFrame, Section } from "@cc/ui";
import { ArrowUpRight, Calendar, ChartBar, MessageSquare, Award, Smartphone, UserCircle } from "lucide-react";

const WIDGETS = [
  { slug: "class-schedule", name: "Class schedule grid", desc: "Timeline by day, filter by discipline.", icon: Calendar },
  { slug: "trial-funnel-calculator", name: "Intro-offer funnel calculator", desc: "See annual revenue lift if you doubled trial conversion.", icon: ChartBar },
  { slug: "belt-tracker", name: "Belt-tracking dashboard", desc: "Visual belt progression preview for parents and students.", icon: Award },
  { slug: "parent-comm-sms", name: "Parent comm SMS preview", desc: "Belt-test reminders and class confirmations.", icon: MessageSquare },
  { slug: "booking-flow", name: "Online booking flow", desc: "3-step animated trial-class booking demo.", icon: Smartphone },
  { slug: "member-portal", name: "Member portal preview", desc: "What members see after they enroll.", icon: UserCircle },
];

export const metadata: Metadata = {
  title: "Playground — interactive martial-arts website widgets",
  description: "Try the components we ship: class schedule, trial booking, belt tracker, parent comm, member portal.",
  alternates: { canonical: "/playground" },
};

export default function PlaygroundIndexPage() {
  return (
    <main>
      <HeroFrame className="min-h-[48dvh]">
        <Container className="relative z-10 grid min-h-[48dvh] content-center gap-4 py-20">
          <p className="text-sm font-medium text-accent">Playground</p>
          <h1 className="max-w-4xl font-display text-5xl font-semibold leading-none md:text-7xl">Interact with what we ship.</h1>
          <p className="max-w-2xl text-lg leading-8 text-muted">
            Each widget is a real, embeddable React component. Drop it in a case study, embed it on your own site, or
            try it standalone.
          </p>
        </Container>
      </HeroFrame>
      <Section className="py-14">
        <Container>
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {WIDGETS.map((widget) => {
              const Icon = widget.icon;
              return (
                <Link key={widget.slug} href={`/playground/${widget.slug}`} className="group">
                  <Card className="h-full overflow-hidden transition group-hover:-translate-y-0.5 group-hover:shadow-overlay">
                    <CardContent className="grid gap-3 p-6">
                      <div className="flex items-baseline justify-between gap-3">
                        <Icon aria-hidden className="size-5 text-accent" />
                        <ArrowUpRight className="size-4 text-muted transition group-hover:text-accent" />
                      </div>
                      <h2 className="font-display text-lg font-semibold leading-tight">{widget.name}</h2>
                      <p className="text-sm text-muted">{widget.desc}</p>
                    </CardContent>
                  </Card>
                </Link>
              );
            })}
          </div>
        </Container>
      </Section>
    </main>
  );
}
