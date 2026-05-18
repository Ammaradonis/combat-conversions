import { addMinutes } from "./time";
import { randomToken, signToken } from "./tokens";

import type { BookingHold } from "./types";

export function createSoftHold(input: {
  id?: string;
  providerId: string;
  eventTypeId: string;
  startUtc: string;
  endUtc: string;
  secret: string;
  nowUtc?: string;
  ttlSeconds?: number;
  ipHash?: string;
  uaHash?: string;
}): BookingHold {
  const now = new Date(input.nowUtc ?? new Date().toISOString());
  const ttlSeconds = input.ttlSeconds ?? 90;
  const id = input.id ?? randomToken(16);
  const holdExpiresAt = addMinutes(now, ttlSeconds / 60).toISOString();
  const payload = {
    sub: id,
    exp: Math.floor(new Date(holdExpiresAt).getTime() / 1000),
    providerId: input.providerId,
    eventTypeId: input.eventTypeId,
    startUtc: input.startUtc,
    endUtc: input.endUtc,
    ...(input.ipHash ? { ipHash: input.ipHash } : {}),
    ...(input.uaHash ? { uaHash: input.uaHash } : {}),
  };
  const publicToken = signToken(payload, input.secret);

  return {
    id,
    providerId: input.providerId,
    eventTypeId: input.eventTypeId,
    startUtc: input.startUtc,
    endUtc: input.endUtc,
    publicToken,
    status: "holding",
    holdExpiresAt,
  };
}

export function isHoldExpired(hold: Pick<BookingHold, "holdExpiresAt" | "status">, nowUtc = new Date().toISOString()) {
  return hold.status === "holding" && new Date(hold.holdExpiresAt) <= new Date(nowUtc);
}

export function transitionHold(
  hold: BookingHold,
  nextStatus: BookingHold["status"],
  nowUtc = new Date().toISOString(),
) {
  if (isHoldExpired(hold, nowUtc) && nextStatus !== "cancelled") {
    throw new Error("hold_expired");
  }
  if (hold.status !== "holding" && hold.status !== "pending") {
    throw new Error("hold_not_convertible");
  }
  return { ...hold, status: nextStatus };
}
