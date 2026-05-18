import { CombatCalendar, Container, NicheBadge, Section } from "@cc/ui";

type BookingPageProps = {
  params: Promise<{ providerSlug: string; eventTypeSlug: string }>;
};

export default async function BookingPage({ params }: BookingPageProps) {
  const { providerSlug, eventTypeSlug } = await params;

  return (
    <main>
      <Section className="py-10 sm:py-14">
        <Container className="grid gap-8">
          <div className="max-w-2xl">
            <NicheBadge>Combat Calendar</NicheBadge>
            <h1 className="mt-5 font-display text-4xl font-semibold leading-tight md:text-5xl">
              Book your discovery call
            </h1>
            <p className="mt-4 text-sm leading-6 text-muted">
              Pick a date, hold a time for 90 seconds, then confirm. Other visitors see held slots disappear in real time.
            </p>
          </div>
          <CombatCalendar providerSlug={providerSlug} eventTypeSlug={eventTypeSlug} />
        </Container>
      </Section>
    </main>
  );
}
