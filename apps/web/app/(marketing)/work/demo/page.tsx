import {
  Comparator,
  ComparatorTimeline,
  Container,
  HeroFrame,
  Section,
  type ComparatorAnnotation,
  type ComparatorAggregateSpot,
  type ComparatorProofMetric,
  type ComparatorVersion,
} from "@cc/ui";

const oldHtml = `<html><head><style>body{margin:0;font-family:Arial,sans-serif;background:#f3f4f6;color:#111827}main{min-height:190vh;padding:30px}.hero{min-height:78vh}.eyebrow{font-size:12px;text-transform:uppercase;color:#6b7280}h1{font-size:42px;line-height:1.02;margin:18px 0}.cta{margin-top:20px;padding:10px 14px;border:1px solid #111;background:white}section{margin-top:92px;padding:26px;background:white;border:1px solid #ddd}a{color:inherit}</style></head><body><main><div class="hero" data-cc-section><p class="eyebrow">Local martial arts</p><h1>Welcome to our academy</h1><p>Class schedule, trial offer, testimonials, and location details compete for attention.</p><button class="cta">Contact us</button></div><section data-cc-section><h2>Class schedule</h2><p>Adults, teens, and kids classes share one dense weekly table.</p></section><section data-cc-section><h2>Trial class</h2><p>The trial offer is below the fold and disconnected from beginner questions.</p></section></main></body></html>`;
const sprintOneHtml = `<html><head><style>body{margin:0;font-family:Arial,sans-serif;background:#fafaf7;color:#0e0e10}main{min-height:190vh;padding:30px}.hero{min-height:78vh}.eyebrow{font-size:12px;color:#1a57ff}h1{font-size:42px;line-height:1.02;margin:18px 0}.cta{margin-top:20px;padding:12px 18px;border:0;border-radius:8px;background:#1a57ff;color:white}section{margin-top:92px;padding:26px;background:#fff;border:1px solid #e5e5e2}</style></head><body><main><div class="hero" data-cc-section><p class="eyebrow">Brazilian Jiu-Jitsu in San Diego</p><h1>Book your first class today</h1><p>Clear trial positioning and beginner fit are visible immediately.</p><button class="cta" data-cc-cta="trial">Start free trial</button></div><section data-cc-section><h2>Beginner-friendly classes</h2><p>Age bands and class fit are grouped beside the next step.</p></section><section data-cc-section><h2>Trust proof</h2><p>Reviews, safety expectations, and coach credentials stay near booking.</p></section></main></body></html>`;
const sprintTwoHtml = `<html><head><style>body{margin:0;font-family:Arial,sans-serif;background:#fafaf7;color:#0e0e10}main{min-height:190vh;padding:30px}.hero{min-height:78vh;display:grid;align-content:center}.eyebrow{font-size:12px;color:#1a57ff}h1{font-size:46px;line-height:1.01;margin:18px 0}.cta{margin-top:20px;padding:12px 18px;border:0;border-radius:8px;background:#1a57ff;color:white}.proof{display:flex;gap:10px;flex-wrap:wrap;margin-top:22px}.proof span{border:1px solid #e5e5e2;border-radius:8px;padding:8px 10px;background:white}section{margin-top:92px;padding:26px;background:#fff;border:1px solid #e5e5e2}</style></head><body><main><div class="hero" data-cc-section><p class="eyebrow">BJJ beginners welcome this week</p><h1>Try your first class with a coach who knows your level</h1><p>The path now pairs promise, schedule, proof, and booking in one scan.</p><button class="cta" data-cc-cta="trial">Claim intro class</button><div class="proof"><span>4.9 rating</span><span>Kids and adults</span><span>No experience needed</span></div></div><section data-cc-section><h2>Schedule with context</h2><p>Slots explain audience, pace, and instructor before the form.</p></section><section data-cc-section><h2>Fast booking</h2><p>The form asks only for the fields needed to prepare the first class.</p></section></main></body></html>`;
const liveHtml = `<html><head><style>body{margin:0;font-family:Arial,sans-serif;background:#0e0e10;color:#fafaf7}main{min-height:190vh;padding:30px}.hero{min-height:78vh;display:grid;align-content:center}.eyebrow{font-size:12px;color:#7fa0ff}h1{font-size:48px;line-height:1;margin:18px 0}.cta{margin-top:20px;padding:13px 20px;border:0;border-radius:8px;background:#7fa0ff;color:#0e0e10;font-weight:700}.proof{display:flex;gap:10px;flex-wrap:wrap;margin-top:22px}.proof span{border:1px solid #2a2a2f;border-radius:8px;padding:8px 10px;background:#18181b}section{margin-top:92px;padding:26px;background:#18181b;border:1px solid #2a2a2f}</style></head><body><main><div class="hero" data-cc-section><p class="eyebrow">Live optimized academy site</p><h1>Start training this week with the right beginner class</h1><p>High-intent visitors can act immediately while still seeing proof, fit, and safety context.</p><button class="cta" data-cc-cta="trial">Book intro class</button><div class="proof"><span>7 clicks to 2</span><span>64% fewer fields</span><span>42% faster LCP</span></div></div><section data-cc-section><h2>Offer-specific schedule</h2><p>Each class card is tied to beginner readiness and booking intent.</p></section><section data-cc-section><h2>Conversion proof</h2><p>Observed and synthetic metrics are labeled before they are shown publicly.</p></section></main></body></html>`;

const annotations: ComparatorAnnotation[] = [
  {
    id: "demo-1",
    side: "new",
    x: 0.28,
    y: 0.24,
    scrollRatio: 0,
    deviceMode: "desktop",
    text: "The revamped hero puts the trial action in the first viewport.",
    isPublic: true,
    source: "manual",
  },
  {
    id: "demo-2",
    side: "old",
    x: 0.64,
    y: 0.54,
    scrollRatio: 0.34,
    deviceMode: "desktop",
    text: "The old page separates the offer from schedule context.",
    isPublic: true,
    source: "manual",
  },
];

const aggregateSpots: ComparatorAggregateSpot[] = [
  { side: "new", x: 0.38, y: 0.34, sampleSize: 47, strength: 0.86, radius: 0.16, label: "CTA attention" },
  { side: "old", x: 0.72, y: 0.58, sampleSize: 39, strength: 0.62, radius: 0.14, kind: "dead-click", label: "Old schedule dead clicks" },
  { side: "new", x: 0.52, y: 0.74, sampleSize: 54, strength: 0.58, radius: 0.2, label: "Form completion" },
];

const proofMetrics: ComparatorProofMetric[] = [
  { label: "Mobile LCP", before: "3.8s", after: "1.9s", delta: "+50%", source: "synthetic", confidence: 92 },
  { label: "Clicks to trial booking", before: "7", after: "2", delta: "-5 clicks", source: "observed", confidence: 88 },
  { label: "Form friction", before: "11 fields", after: "4 fields", delta: "-64%", source: "modeled", confidence: 81 },
];

const versions: ComparatorVersion[] = [
  { id: "original", label: "Original", snapshotUrl: "", html: oldHtml, versionKind: "old" },
  { id: "sprint-1", label: "Sprint 1", snapshotUrl: "", html: sprintOneHtml, versionKind: "iteration" },
  { id: "sprint-2", label: "Sprint 2", snapshotUrl: "", html: sprintTwoHtml, versionKind: "iteration" },
  { id: "live", label: "Live", snapshotUrl: "", html: liveHtml, versionKind: "live" },
];

export default function DemoWorkPage() {
  return (
    <main>
      <HeroFrame className="min-h-[58dvh]">
        <Container className="relative z-10 grid min-h-[58dvh] content-center gap-5 py-20">
          <p className="text-sm font-medium text-accent">Phase 6 live iframe comparator</p>
          <h1 className="max-w-4xl font-display text-5xl font-semibold leading-none md:text-7xl">Demo Academy Revamp</h1>
          <p className="max-w-2xl text-lg leading-8 text-muted">
            The demo uses live HTML iframes with the same bridge contract as snapshot deployments. No video, screenshot, or GIF is used.
          </p>
        </Container>
      </HeroFrame>
      <Section className="py-16">
        <Container className="grid gap-10">
          <Comparator
            projectId="demo"
            projectName="Demo Academy"
            beforeHtml={oldHtml}
            afterHtml={liveHtml}
            annotations={annotations}
            aggregateSpots={aggregateSpots}
            proofMetrics={proofMetrics}
            admin
            enableRecording
          />
          <ComparatorTimeline projectId="demo" versions={versions} defaultPair={["original", "sprint-1"]} />
        </Container>
      </Section>
    </main>
  );
}
