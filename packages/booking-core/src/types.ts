export type SlotUnavailableReason =
  | "past"
  | "min_notice"
  | "max_future"
  | "override_closed"
  | "booked"
  | "buffer"
  | "capacity";

export type Slot = {
  startUtc: string;
  endUtc: string;
  startLocal: string;
  endLocal: string;
  isAvailable: boolean;
  reason?: SlotUnavailableReason;
  capacityRemaining?: number;
  capacityTotal?: number;
};

export type AvailabilityRule = {
  id: string;
  providerId: string;
  eventTypeId: string | null;
  dayOfWeek: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  startTime: string;
  endTime: string;
  timeZone: string;
  validFrom: string | Date | null;
  validUntil: string | Date | null;
};

export type AvailabilityOverride = {
  id: string;
  providerId: string;
  eventTypeId: string | null;
  startTs: string | Date;
  endTs: string | Date;
  kind: "open" | "closed";
  reason: string | null;
};

export type EventType = {
  id: string;
  providerId: string;
  slug: string;
  name: string;
  durationMinutes: number;
  bufferBeforeMinutes: number;
  bufferAfterMinutes: number;
  minNoticeMinutes: number;
  maxFutureDays: number;
  kind: "one_on_one" | "group" | "recurring_series";
  maxAttendees: number | null;
  depositCents?: number | null;
};

export type BookingAttendee = {
  name: string;
  email: string;
  phone?: string | null;
  timezone?: string | null;
  checkedIn?: boolean;
};

export type Booking = {
  id: string;
  startTs: string | Date;
  endTs: string | Date;
  status: "holding" | "pending" | "confirmed" | "cancelled" | "no_show";
  holdExpiresAt?: string | Date | null;
  attendees?: BookingAttendee[] | null;
  seriesId?: string | null;
};

export type GenerateSlotsInput = {
  rules: AvailabilityRule[];
  overrides: AvailabilityOverride[];
  bookings: Booking[];
  eventType: EventType;
  viewerTimezone: string;
  range: { fromUtc: string; toUtc: string };
  nowUtc?: string;
};

export type BookingHold = {
  id: string;
  providerId: string;
  eventTypeId: string;
  startUtc: string;
  endUtc: string;
  publicToken: string;
  status: "holding" | "pending" | "confirmed" | "cancelled";
  holdExpiresAt: string;
};

export type WaitlistEntry = {
  id: string;
  eventTypeId: string;
  customerEmail: string;
  customerName: string;
  customerPhone?: string | null;
  preferredWindow?: string | null;
  position: number;
  createdAt: string;
  notifiedAt?: string | null;
  claimToken?: string | null;
  claimExpiresAt?: string | null;
};

export type RecurringOccurrence = {
  index: number;
  startUtc: string;
  endUtc: string;
};
