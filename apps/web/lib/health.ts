export type HealthPayload = {
  ok: true;
  service: "combat-conversions-web";
  phase: 1;
  region: string;
  ts: string;
};

export function createHealthPayload(now = new Date()): HealthPayload {
  return {
    ok: true,
    service: "combat-conversions-web",
    phase: 1,
    region: process.env.CF_REGION ?? "unknown",
    ts: now.toISOString(),
  };
}

export function createHealthResponse(payload = createHealthPayload()) {
  return new Response(JSON.stringify(payload), {
    status: 200,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store, max-age=0",
    },
  });
}
