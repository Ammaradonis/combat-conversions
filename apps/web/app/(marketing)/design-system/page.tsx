"use client";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  Badge,
  BookingCalendar,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Checkbox,
  Comparator,
  ComparatorOverlayToggle,
  Container,
  DatePicker,
  DojoPulseGauge,
  GuidedMomentRail,
  HeatmapCanvas,
  HeroFrame,
  Input,
  LeadBeltBadge,
  MetricCard,
  PainPointWidget,
  ProgressiveDisclosureSlot,
  Progress,
  ProofDeltaCard,
  RevenueLeakCalculator,
  Section,
  Select,
  SelectOption,
  Skeleton,
  Switch,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Textarea,
} from "@cc/ui";

const beforeHtml = `<html><body style="margin:0;font-family:Arial;background:#eee;color:#111"><main style="padding:24px"><h1>Before</h1><p>Old site structure.</p></main></body></html>`;
const afterHtml = `<html><body style="margin:0;font-family:Arial;background:#fafaf7;color:#0e0e10"><main style="padding:24px"><h1>After</h1><p>Sharper booking path.</p></main></body></html>`;

export default function DesignSystemPage() {
  return (
    <main>
      <HeroFrame className="min-h-[60dvh]">
        <Container className="relative z-10 grid min-h-[60dvh] content-center gap-6 py-20">
          <Badge>Phase 3</Badge>
          <h1 className="max-w-3xl font-display text-5xl font-semibold leading-none">Design system kitchen sink</h1>
        </Container>
      </HeroFrame>
      <Section>
        <Container className="grid gap-8">
          <div data-visual-target="button" className="flex flex-wrap gap-3">
            <Button>Primary</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="outline">Outline</Button>
            <Button variant="destructive">Oxblood</Button>
          </div>
          <Card>
            <CardHeader>
              <CardTitle>Form controls</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4 md:grid-cols-2">
              <Input placeholder="academy@example.com" />
              <Select defaultValue="bjj">
                <SelectOption value="bjj">Brazilian Jiu-Jitsu</SelectOption>
                <SelectOption value="mma">MMA</SelectOption>
              </Select>
              <Textarea placeholder="Message" />
              <div className="flex items-center gap-4">
                <Checkbox aria-label="Checkbox" />
                <Switch aria-label="Switch" />
                <Progress value={82} className="max-w-48" />
                <Skeleton className="h-10 w-24" />
              </div>
              <DatePicker />
            </CardContent>
          </Card>
          <Tabs defaultValue="calendar">
            <TabsList>
              <TabsTrigger value="calendar">Calendar</TabsTrigger>
              <TabsTrigger value="comparator">Comparator</TabsTrigger>
              <TabsTrigger value="intelligence">CIE</TabsTrigger>
            </TabsList>
            <TabsContent value="calendar">
              <BookingCalendar />
            </TabsContent>
            <TabsContent value="comparator">
              <Comparator beforeHtml={beforeHtml} afterHtml={afterHtml} />
            </TabsContent>
            <TabsContent value="intelligence">
              <div className="grid gap-5">
                <div className="flex flex-wrap items-center gap-3">
                  <ComparatorOverlayToggle />
                  <LeadBeltBadge belt="purple" label="Warm founder" score={88} />
                </div>
                <div className="relative min-h-64 overflow-hidden rounded-md border border-border bg-bg">
                  <div className="absolute inset-0 grid place-items-center p-6 text-center">
                    <div>
                      <p className="font-display text-3xl font-semibold">Hero CTA zone</p>
                      <p className="mt-2 text-sm text-muted">The overlay renders above this stage without stealing clicks.</p>
                      <Button className="mt-5">Book trial</Button>
                    </div>
                  </div>
                  <HeatmapCanvas enabled />
                </div>
                <div className="grid gap-5 lg:grid-cols-2">
                  <ProofDeltaCard />
                  <DojoPulseGauge />
                  <GuidedMomentRail />
                  <RevenueLeakCalculator />
                </div>
                <PainPointWidget />
                <ProgressiveDisclosureSlot defaultOpen />
              </div>
            </TabsContent>
          </Tabs>
          <Accordion>
            <AccordionItem open>
              <AccordionTrigger>Metric card</AccordionTrigger>
              <AccordionContent>
                <MetricCard label="Design target" perf={98} a11y={98} bestPractices={100} seo={97} />
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </Container>
      </Section>
    </main>
  );
}
