import { notFound } from "next/navigation";

import { Card, CardContent, CardHeader, CardTitle, Container, Section } from "@cc/ui";

import { getBookingByToken } from "@/lib/booking/store";

type BookingDetailPageProps = {
  params: Promise<{ token: string }>;
};

export default async function BookingDetailPage({ params }: BookingDetailPageProps) {
  const { token } = await params;
  const booking = await getBookingByToken(token);
  if (!booking) notFound();

  return (
    <main>
      <Section>
        <Container className="max-w-3xl">
          <Card>
            <CardHeader>
              <CardTitle>Booking details</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4 text-sm">
              <p>
                <span className="font-semibold">Status:</span> {booking.status}
              </p>
              <p>
                <span className="font-semibold">Time:</span>{" "}
                {new Date(String(booking.startTs)).toLocaleString()} - {new Date(String(booking.endTs)).toLocaleTimeString()}
              </p>
              <p>
                <span className="font-semibold">Name:</span> {booking.customerName}
              </p>
              <p>
                <span className="font-semibold">Email:</span> {booking.customerEmail}
              </p>
              <p className="rounded-md border border-border bg-accent-soft p-3 text-accent">
                Use the secure links in your confirmation email to cancel or reschedule this booking.
              </p>
            </CardContent>
          </Card>
        </Container>
      </Section>
    </main>
  );
}
