import { Comparator, Container, HeroFrame, Section } from "@cc/ui";

const beforeHtml = `<html><body style="margin:0;font-family:Arial,sans-serif;background:#f3f4f6;color:#111827"><main style="min-height:160vh;padding:28px"><p>Before</p><h1>Old academy flow</h1><p>The visitor has to scroll to find the trial class.</p><button>Contact</button><section style="margin-top:80vh"><h2>Schedule</h2><p>Dense schedule table.</p></section></main></body></html>`;
const afterHtml = `<html><body style="margin:0;font-family:Arial,sans-serif;background:#fafaf7;color:#0e0e10"><main style="min-height:160vh;padding:28px"><p style="color:#1a57ff">After</p><h1>Book the right beginner class</h1><p>The offer, proof, and schedule fit are grouped in one path.</p><button style="background:#1a57ff;color:white;border:0;border-radius:8px;padding:12px 18px">Book intro</button><section style="margin-top:80vh"><h2>Beginner slots</h2><p>Cards explain audience and next step.</p></section></main></body></html>`;

export default async function CoBrowsePage({ params }: { params: Promise<{ shortCode: string }> }) {
  const { shortCode } = await params;
  return (
    <main>
      <HeroFrame className="min-h-[42dvh]">
        <Container className="relative z-10 grid min-h-[42dvh] content-center gap-4 py-16">
          <p className="text-sm font-medium text-accent">Co-browse room</p>
          <h1 className="font-display text-5xl font-semibold leading-none">Shared Comparator</h1>
          <p className="max-w-2xl text-muted">Room state syncs divider, device, mode, and scroll through the Phase 6 co-browse endpoint.</p>
        </Container>
      </HeroFrame>
      <Section className="py-12">
        <Container>
          <Comparator projectId="demo" projectName="Co-browse demo" beforeHtml={beforeHtml} afterHtml={afterHtml} coBrowseRoom={shortCode} admin />
        </Container>
      </Section>
    </main>
  );
}
