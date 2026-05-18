"use client";

import * as React from "react";

import { ChevronLeft, ChevronRight, Clock, Globe2, Loader2, Search, X } from "lucide-react";

import { cn } from "../lib/cn";
import { Button, Card, CardContent, Input } from "../primitives";

export type CombatCalendarView = "month" | "week" | "agenda" | "multi-month";

export type CombatSlot = {
  startUtc: string;
  endUtc: string;
  startLocal: string;
  endLocal: string;
  isAvailable: boolean;
  reason?: string;
  capacityRemaining?: number;
  capacityTotal?: number;
};

export type CombatCalendarProps = {
  providerSlug: string;
  eventTypeSlug: string;
  viewerTimezone?: string;
  view?: CombatCalendarView;
  staticSlots?: CombatSlot[];
  onBookingConfirmed?: (booking: { id: string; publicToken: string }) => void;
  className?: string;
};

const DAYS = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"];
const VIEW_OPTIONS: Array<{ value: CombatCalendarView; label: string }> = [
  { value: "month", label: "Month" },
  { value: "week", label: "Week" },
  { value: "agenda", label: "Agenda" },
  { value: "multi-month", label: "3 Months" },
];

const TIME_ZONES = [
  "Europe/Berlin",
  "America/Los_Angeles",
  "America/New_York",
  "America/Chicago",
  "America/Denver",
  "Europe/London",
  "Pacific/Auckland",
  "Australia/Sydney",
  "Asia/Dubai",
  "Asia/Singapore",
];

export function CombatCalendar({
  providerSlug,
  eventTypeSlug,
  viewerTimezone,
  view,
  staticSlots,
  onBookingConfirmed,
  className,
}: CombatCalendarProps) {
  const detectedTimezone = viewerTimezone ?? safeTimeZone();
  const [timezone, setTimezone] = React.useState(detectedTimezone);
  const [cursorMonth, setCursorMonth] = React.useState(() => startOfMonth(new Date()));
  const [selectedDate, setSelectedDate] = React.useState(() => dateKey(new Date()));
  const [slots, setSlots] = React.useState<CombatSlot[]>(staticSlots ?? []);
  const [loading, setLoading] = React.useState(!staticSlots);
  const [activeView, setActiveView] = React.useState<CombatCalendarView>(view ?? "month");
  const [timeZoneOpen, setTimeZoneOpen] = React.useState(false);
  const [query, setQuery] = React.useState("");
  const [heldSlot, setHeldSlot] = React.useState<(CombatSlot & { holdToken?: string; holdExpiresAt?: string }) | null>(null);
  const [message, setMessage] = React.useState<string | null>(null);

  React.useEffect(() => {
    const saved = window.localStorage.getItem("cc-calendar-view") as CombatCalendarView | null;
    if (!view && saved && VIEW_OPTIONS.some((option) => option.value === saved)) setActiveView(saved);
  }, [view]);

  React.useEffect(() => {
    if (view) setActiveView(view);
  }, [view]);

  const range = React.useMemo(() => getFetchRange(cursorMonth, activeView), [activeView, cursorMonth]);
  const fetchAvailability = React.useCallback(async () => {
    if (staticSlots) {
      setSlots(staticSlots);
      return;
    }
    setLoading(true);
    const params = new URLSearchParams({
      providerSlug,
      eventTypeSlug,
      from: range.fromUtc,
      to: range.toUtc,
      viewerTz: timezone,
    });
    const response = await fetch(`/api/bookings/availability?${params.toString()}`, { cache: "no-store" });
    if (!response.ok) {
      setMessage("Availability is temporarily unavailable. Try again in a moment.");
      setLoading(false);
      return;
    }
    const payload = (await response.json()) as { slots: CombatSlot[] };
    setSlots(payload.slots);
    setLoading(false);
  }, [eventTypeSlug, providerSlug, range.fromUtc, range.toUtc, staticSlots, timezone]);

  React.useEffect(() => {
    void fetchAvailability();
  }, [fetchAvailability]);

  React.useEffect(() => {
    if (staticSlots) return;
    const source = new EventSource(`/api/bookings/stream?providerSlug=${encodeURIComponent(providerSlug)}`);
    source.addEventListener("availabilityChanged", () => {
      void fetchAvailability();
    });
    return () => source.close();
  }, [fetchAvailability, providerSlug, staticSlots]);

  React.useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) return;
      const option = VIEW_OPTIONS[Number(event.key) - 1];
      if (option) {
        setActiveView(option.value);
        window.localStorage.setItem("cc-calendar-view", option.value);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const selectedSlots = slots.filter((slot) => dateKeyFromLocal(slot.startLocal) === selectedDate);
  const availableSelectedSlots = selectedSlots.filter((slot) => slot.isAvailable);

  function updateView(nextView: CombatCalendarView) {
    setActiveView(nextView);
    window.localStorage.setItem("cc-calendar-view", nextView);
  }

  async function holdSlot(slot: CombatSlot) {
    setMessage(null);
    const response = await fetch("/api/bookings/hold", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ providerSlug, eventTypeSlug, startUtc: slot.startUtc, endUtc: slot.endUtc, viewerTimezone: timezone }),
    });
    const payload = await response.json();
    if (!response.ok) {
      setMessage(payload.error === "slot_taken" ? "That time was just selected. Pick another opening." : "Could not hold that slot.");
      await fetchAvailability();
      return;
    }
    setHeldSlot({ ...slot, holdToken: payload.hold.publicToken, holdExpiresAt: payload.hold.holdExpiresAt });
  }

  return (
    <Card
      className={cn("max-w-5xl overflow-hidden border-border bg-bg shadow-soft", className)}
      data-visual-target="combat-calendar"
    >
      <CardContent className="grid gap-0 p-0 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div className="p-5 sm:p-6">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Button variant="outline" size="icon" aria-label="Previous month" onClick={() => setCursorMonth(addMonths(cursorMonth, -1))}>
                <ChevronLeft className="size-4" />
              </Button>
              <h2 className="min-w-48 text-center font-display text-xl font-semibold tracking-normal">
                {formatMonth(cursorMonth)}
              </h2>
              <Button variant="outline" size="icon" aria-label="Next month" onClick={() => setCursorMonth(addMonths(cursorMonth, 1))}>
                <ChevronRight className="size-4" />
              </Button>
            </div>
            <div className="inline-flex rounded-md border border-border bg-bg p-1" aria-label="Calendar view">
              {VIEW_OPTIONS.map((option, index) => (
                <button
                  key={option.value}
                  type="button"
                  aria-pressed={activeView === option.value}
                  onClick={() => updateView(option.value)}
                  className={cn(
                    "h-8 rounded-md px-2.5 text-xs font-medium transition",
                    activeView === option.value ? "bg-accent text-bg" : "text-muted hover:bg-accent-soft hover:text-fg",
                  )}
                >
                  <span className="sr-only">{index + 1}. </span>
                  {option.label}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <div className="grid min-h-80 place-items-center text-muted">
              <Loader2 className="size-6 animate-spin" />
            </div>
          ) : (
            <CalendarProjection
              view={activeView}
              month={cursorMonth}
              selectedDate={selectedDate}
              slots={slots}
              timezone={timezone}
              onSelectDate={setSelectedDate}
              onSelectSlot={holdSlot}
            />
          )}

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4 text-sm text-muted">
            <div className="flex items-center gap-2">
              <Globe2 className="size-4" />
              <span>Time zone</span>
              <button type="button" className="font-medium text-accent" onClick={() => setTimeZoneOpen(true)}>
                {formatTimeZoneLabel(timezone)}
              </button>
            </div>
            {message ? <p className="text-sm text-oxblood">{message}</p> : null}
          </div>
        </div>

        <aside className="border-t border-border bg-accent-soft/35 p-5 lg:border-l lg:border-t-0">
          <div className="flex items-center gap-2 text-sm font-semibold">
            <Clock className="size-4 text-accent" />
            {formatDateLabel(selectedDate, timezone)}
          </div>
          <div className="mt-4 grid max-h-[420px] gap-2 overflow-y-auto pr-1">
            {availableSelectedSlots.length > 0 ? (
              availableSelectedSlots.map((slot) => (
                <button
                  key={slot.startUtc}
                  type="button"
                  aria-label={`${formatSlotAria(slot, timezone)}, available`}
                  onClick={() => holdSlot(slot)}
                  className="w-full rounded-md bg-accent-soft px-4 py-3 text-left text-sm font-medium text-accent transition hover:scale-[1.01] hover:bg-accent hover:text-bg focus-visible:ring-2 focus-visible:ring-accent"
                >
                  {formatSlotTime(slot)}
                  {typeof slot.capacityRemaining === "number" && typeof slot.capacityTotal === "number" ? (
                    <span className="ml-2 text-xs">({slot.capacityRemaining}/{slot.capacityTotal} spots left)</span>
                  ) : null}
                </button>
              ))
            ) : (
              <p className="rounded-md border border-border bg-bg p-4 text-sm leading-6 text-muted">
                No openings for this date. Pick another blue date or switch to agenda view.
              </p>
            )}
          </div>
        </aside>
      </CardContent>

      {timeZoneOpen ? (
        <div className="fixed inset-0 z-50 grid place-items-center bg-fg/35 px-4 backdrop-blur-sm" onClick={() => setTimeZoneOpen(false)}>
          <div className="w-full max-w-md rounded-md border border-border bg-bg p-4 shadow-overlay" onClick={(event) => event.stopPropagation()}>
            <div className="flex items-center justify-between gap-3">
              <h3 className="font-display text-lg font-semibold">Choose time zone</h3>
              <Button variant="ghost" size="icon" aria-label="Close" onClick={() => setTimeZoneOpen(false)}>
                <X className="size-4" />
              </Button>
            </div>
            <label className="mt-4 flex items-center gap-2 rounded-md border border-border bg-bg px-3">
              <Search className="size-4 text-muted" />
              <Input value={query} onChange={(event) => setQuery(event.currentTarget.value)} placeholder="Search IANA timezone" className="border-0 shadow-none focus:border-transparent" />
            </label>
            <div className="mt-3 grid max-h-72 gap-1 overflow-y-auto">
              {TIME_ZONES.filter((item) => item.toLowerCase().includes(query.toLowerCase())).map((item) => (
                <button
                  key={item}
                  type="button"
                  className={cn("rounded-md px-3 py-2 text-left text-sm hover:bg-accent-soft", item === timezone && "bg-accent-soft text-accent")}
                  onClick={() => {
                    setTimezone(item);
                    setTimeZoneOpen(false);
                  }}
                >
                  {formatTimeZoneLabel(item)}
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : null}

      {heldSlot ? (
        <BookingFormDialog
          slot={heldSlot}
          providerSlug={providerSlug}
          eventTypeSlug={eventTypeSlug}
          timezone={timezone}
          onClose={() => setHeldSlot(null)}
          onConfirmed={(booking) => {
            setHeldSlot(null);
            setMessage("Your call is confirmed. Check your email for the calendar invite.");
            onBookingConfirmed?.(booking);
            void fetchAvailability();
          }}
        />
      ) : null}
    </Card>
  );
}

function CalendarProjection({
  view,
  month,
  selectedDate,
  slots,
  timezone,
  onSelectDate,
  onSelectSlot,
}: {
  view: CombatCalendarView;
  month: Date;
  selectedDate: string;
  slots: CombatSlot[];
  timezone: string;
  onSelectDate: (date: string) => void;
  onSelectSlot: (slot: CombatSlot) => void;
}) {
  if (view === "agenda") {
    return <AgendaView slots={slots} timezone={timezone} onSelectDate={onSelectDate} onSelectSlot={onSelectSlot} />;
  }
  if (view === "week") {
    return <WeekView selectedDate={selectedDate} slots={slots} timezone={timezone} onSelectDate={onSelectDate} onSelectSlot={onSelectSlot} />;
  }
  if (view === "multi-month") {
    return (
      <div className="grid gap-6 xl:grid-cols-3">
        {[0, 1, 2].map((offset) => (
          <MonthGrid
            key={offset}
            compact
            month={addMonths(month, offset)}
            selectedDate={selectedDate}
            slots={slots}
            onSelectDate={onSelectDate}
          />
        ))}
      </div>
    );
  }
  return <MonthGrid month={month} selectedDate={selectedDate} slots={slots} onSelectDate={onSelectDate} />;
}

function MonthGrid({
  month,
  selectedDate,
  slots,
  onSelectDate,
  compact,
}: {
  month: Date;
  selectedDate: string;
  slots: CombatSlot[];
  onSelectDate: (date: string) => void;
  compact?: boolean;
}) {
  const days = getMonthGrid(month);
  const availableDates = new Set(slots.filter((slot) => slot.isAvailable).map((slot) => dateKeyFromLocal(slot.startLocal)));
  const today = dateKey(new Date());

  function moveSelection(offset: number) {
    const current = parseDateKey(selectedDate);
    onSelectDate(dateKey(new Date(current.getFullYear(), current.getMonth(), current.getDate() + offset)));
  }

  return (
    <div>
      {compact ? <h3 className="mb-3 text-center font-display text-base font-semibold">{formatMonth(month)}</h3> : null}
      <div className="grid grid-cols-7 gap-2 text-center text-xs font-medium uppercase tracking-wide text-muted" aria-hidden="true">
        {DAYS.map((day) => (
          <div key={day} className="py-1">{day}</div>
        ))}
      </div>
      <div role="grid" aria-label={formatMonth(month)} className="mt-2 grid grid-cols-7 gap-2">
        {days.map((day) => {
          const key = dateKey(day);
          const inMonth = day.getMonth() === month.getMonth();
          const selected = key === selectedDate;
          const available = availableDates.has(key);
          const disabled = !inMonth || !available;
          return (
            <button
              key={key}
              type="button"
              role="gridcell"
              aria-selected={selected}
              aria-disabled={disabled}
              tabIndex={selected ? 0 : -1}
              onClick={() => !disabled && onSelectDate(key)}
              onKeyDown={(event) => {
                if (event.key === "ArrowRight") moveSelection(1);
                if (event.key === "ArrowLeft") moveSelection(-1);
                if (event.key === "ArrowDown") moveSelection(7);
                if (event.key === "ArrowUp") moveSelection(-7);
                if ((event.key === "Enter" || event.key === " ") && !disabled) {
                  onSelectDate(key);
                }
              }}
              className={cn(
                "relative mx-auto grid size-10 place-items-center rounded-full text-sm font-medium text-accent transition focus-visible:ring-2 focus-visible:ring-accent",
                available && "bg-accent-soft motion-safe:hover:scale-[1.04]",
                selected && "bg-accent-soft ring-2 ring-accent ring-offset-2 ring-offset-bg",
                disabled && "cursor-not-allowed bg-transparent opacity-30",
              )}
            >
              {day.getDate()}
              {key === today ? <span className="absolute bottom-1 size-1 rounded-full bg-accent" /> : null}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function WeekView({
  selectedDate,
  slots,
  timezone,
  onSelectDate,
  onSelectSlot,
}: {
  selectedDate: string;
  slots: CombatSlot[];
  timezone: string;
  onSelectDate: (date: string) => void;
  onSelectSlot: (slot: CombatSlot) => void;
}) {
  const week = getWeekDays(parseDateKey(selectedDate));
  const hours = Array.from({ length: 12 }, (_, index) => index + 6);
  return (
    <div className="overflow-x-auto">
      <div role="grid" aria-label="Week availability" className="min-w-[720px] grid grid-cols-[64px_repeat(7,minmax(84px,1fr))] gap-px rounded-md border border-border bg-border">
        <div className="bg-bg p-2" />
        {week.map((day) => (
          <button key={dateKey(day)} type="button" className="bg-bg p-2 text-center text-xs font-semibold" onClick={() => onSelectDate(dateKey(day))}>
            {formatShortDay(day)}
          </button>
        ))}
        {hours.map((hour) => (
          <React.Fragment key={hour}>
            <div className="bg-bg p-2 text-xs text-muted">{hour}:00</div>
            {week.map((day) => {
              const dayKey = dateKey(day);
              const slot = slots.find((item) => item.isAvailable && dateKeyFromLocal(item.startLocal) === dayKey && new Date(item.startUtc).getUTCHours() === hour);
              return (
                <button
                  key={`${dayKey}-${hour}`}
                  type="button"
                  disabled={!slot}
                  onClick={() => slot && onSelectSlot(slot)}
                  className={cn("min-h-14 bg-bg p-1 text-xs text-muted", slot && "bg-accent-soft text-accent hover:bg-accent hover:text-bg")}
                >
                  {slot ? formatSlotTime(slot) : ""}
                </button>
              );
            })}
          </React.Fragment>
        ))}
      </div>
      <p className="mt-3 text-xs text-muted">Week view uses the same generated slots in {formatTimeZoneLabel(timezone)}.</p>
    </div>
  );
}

function AgendaView({
  slots,
  timezone,
  onSelectDate,
  onSelectSlot,
}: {
  slots: CombatSlot[];
  timezone: string;
  onSelectDate: (date: string) => void;
  onSelectSlot: (slot: CombatSlot) => void;
}) {
  const availableSlots = slots.filter((slot) => slot.isAvailable);
  return (
    <ol className="grid max-h-[520px] gap-2 overflow-y-auto" aria-label="Agenda availability">
      {availableSlots.map((slot) => (
        <li key={slot.startUtc}>
          <button
            type="button"
            className="flex w-full items-center justify-between gap-4 rounded-md border border-border bg-bg p-3 text-left text-sm hover:bg-accent-soft"
            onClick={() => {
              onSelectDate(dateKeyFromLocal(slot.startLocal));
              onSelectSlot(slot);
            }}
          >
            <span>
              <span className="block font-semibold">{formatDateLabel(dateKeyFromLocal(slot.startLocal), timezone)}</span>
              <span className="text-muted">{formatSlotTime(slot)}</span>
            </span>
            <span className="rounded-full bg-accent-soft px-2 py-1 text-xs font-semibold text-accent">Available</span>
          </button>
        </li>
      ))}
    </ol>
  );
}

function BookingFormDialog({
  slot,
  providerSlug,
  eventTypeSlug,
  timezone,
  onClose,
  onConfirmed,
}: {
  slot: CombatSlot & { holdToken?: string; holdExpiresAt?: string };
  providerSlug: string;
  eventTypeSlug: string;
  timezone: string;
  onClose: () => void;
  onConfirmed: (booking: { id: string; publicToken: string }) => void;
}) {
  const [pending, setPending] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError(null);
    const formData = new FormData(event.currentTarget);
    const response = await fetch("/api/bookings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        providerSlug,
        eventTypeSlug,
        holdToken: slot.holdToken,
        startUtc: slot.startUtc,
        endUtc: slot.endUtc,
        customerName: formData.get("customerName"),
        customerEmail: formData.get("customerEmail"),
        customerPhone: formData.get("customerPhone"),
        customerTimezone: timezone,
      }),
    });
    const payload = await response.json();
    setPending(false);
    if (!response.ok) {
      setError(payload.error === "slot_taken" ? "That time was just booked. Pick another opening." : "Could not confirm the booking.");
      return;
    }
    onConfirmed({ id: payload.booking.id, publicToken: payload.booking.publicToken });
  }

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-fg/35 px-4 backdrop-blur-sm" onClick={onClose}>
      <form role="dialog" aria-modal="true" aria-labelledby="booking-form-title" className="w-full max-w-lg rounded-md border border-border bg-bg p-5 shadow-overlay" onSubmit={submit} onClick={(event) => event.stopPropagation()}>
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 id="booking-form-title" className="font-display text-xl font-semibold">Confirm your call</h3>
            <p className="mt-1 text-sm text-muted">{formatSlotAria(slot, timezone)}</p>
          </div>
          <Button variant="ghost" size="icon" aria-label="Close" onClick={onClose}>
            <X className="size-4" />
          </Button>
        </div>
        <div className="mt-5 grid gap-3">
          <Input name="customerName" placeholder="Name" autoComplete="name" required />
          <Input name="customerEmail" type="email" placeholder="Email" autoComplete="email" required />
          <Input name="customerPhone" type="tel" placeholder="Phone" autoComplete="tel" />
          {slot.holdExpiresAt ? <p className="text-xs text-muted">Held until {new Date(slot.holdExpiresAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}.</p> : null}
          {error ? <p className="text-sm text-oxblood">{error}</p> : null}
          <Button type="submit" disabled={pending}>
            {pending ? <Loader2 className="size-4 animate-spin" /> : null}
            Confirm booking
          </Button>
        </div>
      </form>
    </div>
  );
}

export type BookingCalendarSlot = {
  label: string;
  available?: boolean;
};

export function BookingCalendar({ month = new Date(), className }: { month?: Date; className?: string }) {
  const demoSlots = React.useMemo(() => demoSlotsForMonth(month), [month]);
  return (
    <div data-visual-target="booking-calendar" className={className}>
      <CombatCalendar
        providerSlug="founder"
        eventTypeSlug="discovery-call"
        staticSlots={demoSlots}
        viewerTimezone={safeTimeZone()}
      />
    </div>
  );
}

function demoSlotsForMonth(month: Date): CombatSlot[] {
  const base = new Date(month.getFullYear(), month.getMonth(), 17, 10, 0, 0);
  return [0, 1, 2, 3, 7, 8, 11].flatMap((offset) => {
    const day = new Date(base.getFullYear(), base.getMonth(), base.getDate() + offset, 10, 0, 0);
    return [0, 1, 2].map((slotIndex) => {
      const start = new Date(day.getFullYear(), day.getMonth(), day.getDate(), 10 + slotIndex, slotIndex === 2 ? 30 : 0);
      const end = new Date(start.getTime() + 30 * 60 * 1000);
      return {
        startUtc: start.toISOString(),
        endUtc: end.toISOString(),
        startLocal: start.toISOString(),
        endLocal: end.toISOString(),
        isAvailable: slotIndex !== 2 || offset % 2 === 0,
      };
    });
  });
}

function safeTimeZone() {
  return Intl.DateTimeFormat().resolvedOptions().timeZone || "Europe/Berlin";
}

function startOfMonth(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

function addMonths(date: Date, months: number) {
  return new Date(date.getFullYear(), date.getMonth() + months, 1);
}

function getFetchRange(month: Date, view: CombatCalendarView) {
  const months = view === "multi-month" ? 3 : 1;
  return {
    fromUtc: new Date(Date.UTC(month.getFullYear(), month.getMonth(), 1)).toISOString(),
    toUtc: new Date(Date.UTC(month.getFullYear(), month.getMonth() + months, 1)).toISOString(),
  };
}

function getMonthGrid(month: Date) {
  const first = new Date(month.getFullYear(), month.getMonth(), 1);
  const mondayOffset = (first.getDay() + 6) % 7;
  const start = new Date(first);
  start.setDate(first.getDate() - mondayOffset);
  return Array.from({ length: 42 }, (_, index) => new Date(start.getFullYear(), start.getMonth(), start.getDate() + index));
}

function getWeekDays(date: Date) {
  const mondayOffset = (date.getDay() + 6) % 7;
  const monday = new Date(date.getFullYear(), date.getMonth(), date.getDate() - mondayOffset);
  return Array.from({ length: 7 }, (_, index) => new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + index));
}

function dateKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function dateKeyFromLocal(value: string) {
  return value.slice(0, 10);
}

function parseDateKey(value: string) {
  const [year = new Date().getFullYear(), month = 1, day = 1] = value.split("-").map(Number);
  return new Date(year, month - 1, day);
}

function formatMonth(date: Date) {
  return new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric" }).format(date);
}

function formatShortDay(date: Date) {
  return new Intl.DateTimeFormat("en-US", { weekday: "short", day: "numeric" }).format(date);
}

function formatDateLabel(value: string, timezone: string) {
  return new Intl.DateTimeFormat("en-US", { weekday: "long", month: "long", day: "numeric", timeZone: timezone }).format(parseDateKey(value));
}

function formatTimeZoneLabel(timezone: string) {
  const now = new Date();
  const name = new Intl.DateTimeFormat("en-US", { timeZone: timezone, timeZoneName: "long" })
    .formatToParts(now)
    .find((part) => part.type === "timeZoneName")?.value ?? timezone;
  const time = new Intl.DateTimeFormat("en-US", { timeZone: timezone, hour: "2-digit", minute: "2-digit" }).format(now);
  return `${name} (${time})`;
}

function formatSlotTime(slot: CombatSlot) {
  const start = slot.startLocal.slice(11, 16);
  const end = slot.endLocal.slice(11, 16);
  return `${start}-${end}`;
}

function formatSlotAria(slot: CombatSlot, timezone: string) {
  const start = new Date(slot.startUtc);
  const end = new Date(slot.endUtc);
  const date = new Intl.DateTimeFormat("en-US", { weekday: "long", month: "long", day: "numeric", timeZone: timezone }).format(start);
  const startTime = new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit", timeZone: timezone }).format(start);
  const endTime = new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit", timeZone: timezone }).format(end);
  return `${date}, ${startTime} to ${endTime} ${formatTimeZoneLabel(timezone)}`;
}
