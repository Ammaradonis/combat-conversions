import type { Meta, StoryObj } from "@storybook/react";
import { Code2, Gauge, Sparkles as SparklesIcon } from "lucide-react";

import {
  AnimatedBeam,
  BackgroundBeams,
  Container,
  FluidGlassShader,
  Globe,
  HeroFrame,
  MagicButton,
  MarqueeBeam,
  MetricCard,
  MovingBorder,
  NicheBadge,
  Section,
  Sparkles,
  Stat,
  TechChip,
  TextReveal,
  ThreeDCard,
  WordRotate,
} from "../index";

const meta = {
  title: "Design System/Layout + Motion",
  parameters: { layout: "fullscreen" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Foundation: Story = {
  render: () => (
    <HeroFrame>
      <FluidGlassShader />
      <BackgroundBeams />
      <Sparkles />
      <Container className="relative z-10 flex min-h-dvh flex-col justify-center gap-10">
        <div className="max-w-3xl">
          <NicheBadge>BJJ / MMA / Muay Thai</NicheBadge>
          <h1 className="mt-6 font-display text-6xl font-semibold leading-none">
            <TextReveal>Live revamps for </TextReveal>{" "}
            <WordRotate words={["dojo owners", "fight gyms", "academy teams"]} />
          </h1>
          <div className="mt-8 flex flex-wrap gap-3">
            <MagicButton>Book a Call</MagicButton>
            <TechChip icon={Gauge} label="Lighthouse 95+" />
            <TechChip icon={Code2} label="Live iframe comparator" />
            <TechChip icon={SparklesIcon} label="AI audit funnel" />
          </div>
        </div>
        <AnimatedBeam />
        <div className="grid gap-4 md:grid-cols-4">
          <Stat value={42} suffix="%" label="average lift target" />
          <Stat value={95} suffix="+" label="Lighthouse floor" />
          <Stat value={0} label="third-party booking seats" />
          <Stat value={50} label="snapshot deploy slots" />
        </div>
        <Section className="py-12">
          <div className="grid gap-4 md:grid-cols-3">
            <ThreeDCard className="p-5">3D card primitive</ThreeDCard>
            <MovingBorder>
              <div className="p-5">Moving border primitive</div>
            </MovingBorder>
            <MetricCard label="Sample revamp" perf={98} a11y={96} bestPractices={100} seo={97} />
          </div>
        </Section>
        <Globe className="absolute right-10 top-24 hidden w-40 md:block" />
        <MarqueeBeam items={["BJJ", "MMA", "Muay Thai", "Karate", "Krav Maga", "Taekwondo"]} />
      </Container>
    </HeroFrame>
  ),
};
