import { toDate } from "./time";

import type { BookingAttendee } from "./types";

export type IcsEventInput = {
  id: string;
  startUtc: string | Date;
  endUtc: string | Date;
  summary: string;
  description?: string;
  location?: string;
  organizer: { name: string; email: string };
  attendee?: BookingAttendee;
  url?: string;
  createdUtc?: string | Date;
};

export function generateIcs(input: IcsEventInput) {
  const created = toIcsDate(toDate(input.createdUtc ?? new Date()));
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Combat Conversions//Combat Calendar//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:REQUEST",
    "BEGIN:VEVENT",
    `UID:${escapeIcs(input.id)}@combatconversions.online`,
    `DTSTAMP:${created}`,
    `DTSTART:${toIcsDate(toDate(input.startUtc))}`,
    `DTEND:${toIcsDate(toDate(input.endUtc))}`,
    `SUMMARY:${escapeIcs(input.summary)}`,
    `ORGANIZER;CN=${escapeIcs(input.organizer.name)}:mailto:${input.organizer.email}`,
  ];

  if (input.attendee) {
    lines.push(`ATTENDEE;CN=${escapeIcs(input.attendee.name)};ROLE=REQ-PARTICIPANT:mailto:${input.attendee.email}`);
  }
  if (input.description) lines.push(`DESCRIPTION:${escapeIcs(input.description)}`);
  if (input.location) lines.push(`LOCATION:${escapeIcs(input.location)}`);
  if (input.url) lines.push(`URL:${input.url}`);
  lines.push("END:VEVENT", "END:VCALENDAR");

  return foldIcsLines(lines).join("\r\n");
}

export function calendarLinks(input: {
  startUtc: string | Date;
  endUtc: string | Date;
  title: string;
  details?: string;
  location?: string;
}) {
  const start = toIcsDate(toDate(input.startUtc));
  const end = toIcsDate(toDate(input.endUtc));
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: input.title,
    dates: `${start}/${end}`,
  });
  if (input.details) params.set("details", input.details);
  if (input.location) params.set("location", input.location);

  return {
    google: `https://calendar.google.com/calendar/render?${params.toString()}`,
    outlook: `https://outlook.live.com/calendar/0/deeplink/compose?${new URLSearchParams({
      subject: input.title,
      startdt: toDate(input.startUtc).toISOString(),
      enddt: toDate(input.endUtc).toISOString(),
      body: input.details ?? "",
      location: input.location ?? "",
    }).toString()}`,
    apple: "data:text/calendar;charset=utf8," + encodeURIComponent(generateIcs({
      id: `preview-${start}`,
      startUtc: input.startUtc,
      endUtc: input.endUtc,
      summary: input.title,
      ...(input.details ? { description: input.details } : {}),
      ...(input.location ? { location: input.location } : {}),
      organizer: { name: "Combat Conversions", email: "alkhdrmamwn45@gmail.com" },
    })),
  };
}

function toIcsDate(date: Date) {
  return date.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
}

function escapeIcs(value: string) {
  return value.replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/,/g, "\\,").replace(/;/g, "\\;");
}

function foldIcsLines(lines: string[]) {
  return lines.flatMap((line) => {
    if (line.length <= 75) return line;
    const folded: string[] = [];
    let cursor = line;
    folded.push(cursor.slice(0, 75));
    cursor = cursor.slice(75);
    while (cursor.length > 0) {
      folded.push(` ${cursor.slice(0, 74)}`);
      cursor = cursor.slice(74);
    }
    return folded;
  });
}
