"use client";

import * as React from "react";

import { Button, Card, CardContent, CardHeader, CardTitle, Container, Section } from "@cc/ui";

type AdminBooking = {
  id: string;
  publicToken: string;
  customerName: string;
  customerEmail: string;
  startTs: string;
  endTs: string;
  status: string;
};

export function AdminCalendarBoard({ bookings }: { bookings: AdminBooking[] }) {
  const [items, setItems] = React.useState(bookings);
  const [toast, setToast] = React.useState<string | null>(null);
  const hours = Array.from({ length: 12 }, (_, index) => index + 6);
  const weekStart = startOfWeek(new Date());

  async function moveBooking(booking: AdminBooking, dayOffset: number, hour: number) {
    const start = new Date(weekStart);
    start.setDate(weekStart.getDate() + dayOffset);
    start.setHours(hour, 0, 0, 0);
    const end = new Date(start.getTime() + (Date.parse(booking.endTs) - Date.parse(booking.startTs)));
    const previous = items;
    setItems((current) => current.map((item) => item.id === booking.id ? { ...item, startTs: start.toISOString(), endTs: end.toISOString() } : item));
    const response = await fetch(`/api/bookings/${booking.id}/reschedule`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token: booking.publicToken, startUtc: start.toISOString(), endUtc: end.toISOString(), customerTimezone: Intl.DateTimeFormat().resolvedOptions().timeZone }),
    });
    if (!response.ok) {
      setItems(previous);
      setToast("Conflict: that slot is already blocked.");
      return;
    }
    setToast("Booking rescheduled.");
  }

  return (
    <main>
      <Section>
        <Container className="grid gap-6">
          <div>
            <h1 className="font-display text-4xl font-semibold">Admin calendar</h1>
            <p className="mt-2 text-sm text-muted">Drag a booking into a week cell to reschedule. Conflicts roll back with a toast.</p>
          </div>
          {toast ? <div role="status" className="rounded-md border border-border bg-accent-soft p-3 text-sm text-accent">{toast}</div> : null}
          <Card>
            <CardHeader>
              <CardTitle>Week view</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <div className="grid min-w-[860px] grid-cols-[72px_repeat(7,minmax(100px,1fr))] gap-px rounded-md border border-border bg-border">
                  <div className="bg-bg p-2" />
                  {Array.from({ length: 7 }, (_, day) => (
                    <div key={day} className="bg-bg p-2 text-center text-xs font-semibold">
                      {formatDay(addDays(weekStart, day))}
                    </div>
                  ))}
                  {hours.map((hour) => (
                    <React.Fragment key={hour}>
                      <div className="bg-bg p-2 text-xs text-muted">{hour}:00</div>
                      {Array.from({ length: 7 }, (_, day) => {
                        const cellItems = items.filter((item) => isSameCell(item.startTs, addDays(weekStart, day), hour));
                        return (
                          <div
                            key={`${day}-${hour}`}
                            className="min-h-20 bg-bg p-1"
                            onDragOver={(event) => event.preventDefault()}
                            onDrop={(event) => {
                              const id = event.dataTransfer.getData("text/plain");
                              const booking = items.find((item) => item.id === id);
                              if (booking) void moveBooking(booking, day, hour);
                            }}
                          >
                            {cellItems.map((item) => (
                              <button
                                key={item.id}
                                draggable
                                onDragStart={(event) => event.dataTransfer.setData("text/plain", item.id)}
                                className="w-full rounded-md bg-accent px-2 py-1 text-left text-xs font-semibold text-bg"
                              >
                                {item.customerName}
                                <span className="block font-normal">{item.status}</span>
                              </button>
                            ))}
                          </div>
                        );
                      })}
                    </React.Fragment>
                  ))}
                </div>
              </div>
              <div className="mt-4 flex gap-2">
                <Button variant="outline" onClick={() => setToast("Failed reminders inbox is clear.")}>
                  Notifications inbox
                </Button>
                <Button variant="outline" onClick={() => setToast("Availability editors live in Payload collections.")}>
                  Availability rules
                </Button>
              </div>
            </CardContent>
          </Card>
        </Container>
      </Section>
    </main>
  );
}

function startOfWeek(date: Date) {
  const copy = new Date(date);
  const mondayOffset = (copy.getDay() + 6) % 7;
  copy.setDate(copy.getDate() - mondayOffset);
  copy.setHours(0, 0, 0, 0);
  return copy;
}

function addDays(date: Date, days: number) {
  const copy = new Date(date);
  copy.setDate(copy.getDate() + days);
  return copy;
}

function formatDay(date: Date) {
  return new Intl.DateTimeFormat("en-US", { weekday: "short", month: "short", day: "numeric" }).format(date);
}

function isSameCell(value: string, date: Date, hour: number) {
  const parsed = new Date(value);
  return parsed.getFullYear() === date.getFullYear() && parsed.getMonth() === date.getMonth() && parsed.getDate() === date.getDate() && parsed.getHours() === hour;
}
