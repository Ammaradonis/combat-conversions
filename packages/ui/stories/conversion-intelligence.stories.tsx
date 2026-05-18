import {
  Button,
  ComparatorOverlayToggle,
  DojoPulseGauge,
  GuidedMomentRail,
  HeatmapCanvas,
  LeadBeltBadge,
  PainPointWidget,
  ProgressiveDisclosureSlot,
  ProofDeltaCard,
  RevenueLeakCalculator,
} from "../index";

import type { Meta, StoryObj } from "@storybook/react";


const meta = {
  title: "Design System/Conversion Intelligence",
  parameters: { layout: "padded" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Desktop: Story = {
  render: () => (
    <div className="grid max-w-6xl gap-6">
      <div className="flex flex-wrap items-center gap-3">
        <ComparatorOverlayToggle />
        <LeadBeltBadge belt="blue" label="Ready lead" score={82} />
      </div>
      <div className="grid gap-5 lg:grid-cols-[1fr_1fr]">
        <ProofDeltaCard />
        <DojoPulseGauge />
      </div>
      <div className="relative min-h-80 overflow-hidden rounded-md border border-border bg-bg">
        <div className="absolute inset-0 grid place-items-center p-8 text-center">
          <div>
            <p className="font-display text-4xl font-semibold">Live comparator stage</p>
            <p className="mt-2 text-sm text-muted">Heatmap is a canvas layer with pointer events disabled.</p>
            <Button className="mt-5">Book trial</Button>
          </div>
        </div>
        <HeatmapCanvas enabled />
      </div>
      <div className="grid gap-5 lg:grid-cols-[0.9fr_1.1fr]">
        <GuidedMomentRail />
        <RevenueLeakCalculator />
      </div>
      <PainPointWidget />
      <ProgressiveDisclosureSlot defaultOpen />
    </div>
  ),
};

export const Mobile: Story = {
  parameters: {
    viewport: { defaultViewport: "mobile2" },
  },
  render: () => (
    <div className="grid max-w-sm gap-4">
      <ComparatorOverlayToggle compact />
      <LeadBeltBadge belt="purple" label="Warm lead" score={74} />
      <ProofDeltaCard />
      <div className="relative min-h-64 overflow-hidden rounded-md border border-border bg-bg">
        <div className="absolute inset-0 grid place-items-center p-6 text-center">
          <p className="font-display text-2xl font-semibold">CTA heat zone</p>
        </div>
        <HeatmapCanvas enabled intensity={0.7} />
      </div>
      <GuidedMomentRail />
      <PainPointWidget />
    </div>
  ),
};

export const ReducedMotion: Story = {
  parameters: {
    chromatic: { prefersReducedMotion: "reduce" },
  },
  render: () => (
    <div className="grid max-w-4xl gap-5 [animation-duration:0.01ms]">
      <ComparatorOverlayToggle defaultValue="saliency" />
      <LeadBeltBadge belt="black" label="Qualified lead" score={96} pulse={false} />
      <DojoPulseGauge value={91} />
      <ProgressiveDisclosureSlot defaultOpen />
    </div>
  ),
};
