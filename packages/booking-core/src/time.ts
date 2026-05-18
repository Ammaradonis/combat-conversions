const dateTimeFormatters = new Map<string, Intl.DateTimeFormat>();

function formatter(timeZone: string) {
  const existing = dateTimeFormatters.get(timeZone);
  if (existing) return existing;
  const next = new Intl.DateTimeFormat("en-US", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  });
  dateTimeFormatters.set(timeZone, next);
  return next;
}

export type LocalParts = {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
};

export function getLocalParts(date: Date, timeZone: string): LocalParts {
  const parts = formatter(timeZone).formatToParts(date);
  const value = (type: Intl.DateTimeFormatPartTypes) =>
    Number(parts.find((part) => part.type === type)?.value ?? 0);

  return {
    year: value("year"),
    month: value("month"),
    day: value("day"),
    hour: value("hour"),
    minute: value("minute"),
    second: value("second"),
  };
}

export function getOffsetMs(date: Date, timeZone: string) {
  const local = getLocalParts(date, timeZone);
  const localAsUtc = Date.UTC(
    local.year,
    local.month - 1,
    local.day,
    local.hour,
    local.minute,
    local.second,
  );
  return localAsUtc - date.getTime();
}

export function localDateTimeToUtc(
  timeZone: string,
  local: Omit<LocalParts, "second"> & { second?: number },
): Date | null {
  const localMs = Date.UTC(
    local.year,
    local.month - 1,
    local.day,
    local.hour,
    local.minute,
    local.second ?? 0,
  );

  const offsets = new Set<number>();
  for (let hour = -36; hour <= 36; hour += 1) {
    offsets.add(getOffsetMs(new Date(localMs + hour * 60 * 60 * 1000), timeZone));
  }

  const candidates = [...offsets]
    .map((offset) => new Date(localMs - offset))
    .filter((candidate) => {
      const projected = getLocalParts(candidate, timeZone);
      return (
        projected.year === local.year &&
        projected.month === local.month &&
        projected.day === local.day &&
        projected.hour === local.hour &&
        projected.minute === local.minute &&
        projected.second === (local.second ?? 0)
      );
    })
    .sort((a, b) => a.getTime() - b.getTime());

  return candidates[0] ?? null;
}

export function addMinutes(date: Date, minutes: number) {
  return new Date(date.getTime() + minutes * 60 * 1000);
}

export function addDaysToPlainDate(date: Pick<LocalParts, "year" | "month" | "day">, days: number) {
  const utc = new Date(Date.UTC(date.year, date.month - 1, date.day + days));
  return { year: utc.getUTCFullYear(), month: utc.getUTCMonth() + 1, day: utc.getUTCDate() };
}

export function comparePlainDate(
  a: Pick<LocalParts, "year" | "month" | "day">,
  b: Pick<LocalParts, "year" | "month" | "day">,
) {
  return (
    Date.UTC(a.year, a.month - 1, a.day) -
    Date.UTC(b.year, b.month - 1, b.day)
  );
}

export function getDayOfWeek(date: Pick<LocalParts, "year" | "month" | "day">) {
  return new Date(Date.UTC(date.year, date.month - 1, date.day)).getUTCDay() as 0 | 1 | 2 | 3 | 4 | 5 | 6;
}

export function parseTime(value: string) {
  const match = /^(\d{2}):(\d{2})(?::(\d{2}))?$/.exec(value);
  if (!match) throw new Error(`Invalid HH:MM time: ${value}`);
  return {
    hour: Number(match[1]),
    minute: Number(match[2]),
    second: Number(match[3] ?? 0),
  };
}

export function toIso(date: string | Date) {
  return (date instanceof Date ? date : new Date(date)).toISOString();
}

export function formatLocalIso(date: Date, timeZone: string) {
  const parts = getLocalParts(date, timeZone);
  const offset = getOffsetMs(date, timeZone);
  const sign = offset >= 0 ? "+" : "-";
  const abs = Math.abs(offset);
  const offsetHours = Math.floor(abs / 3_600_000);
  const offsetMinutes = Math.floor((abs % 3_600_000) / 60_000);
  return `${pad(parts.year, 4)}-${pad(parts.month)}-${pad(parts.day)}T${pad(parts.hour)}:${pad(
    parts.minute,
  )}:${pad(parts.second)}${sign}${pad(offsetHours)}:${pad(offsetMinutes)}`;
}

export function pad(value: number, length = 2) {
  return String(value).padStart(length, "0");
}

export function intersects(aStart: Date, aEnd: Date, bStart: Date, bEnd: Date) {
  return aStart < bEnd && aEnd > bStart;
}

export function contains(containerStart: Date, containerEnd: Date, childStart: Date, childEnd: Date) {
  return childStart >= containerStart && childEnd <= containerEnd;
}

export function toDate(value: string | Date) {
  return value instanceof Date ? value : new Date(value);
}
