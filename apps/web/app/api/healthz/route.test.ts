import { describe, expect, it } from "vitest";

import { GET as apiHealthz } from "./route";
import { GET as rootHealthz } from "../../healthz/route";

async function readJson(response: Response) {
  return (await response.json()) as Record<string, unknown>;
}

describe("health probes", () => {
  it("/api/healthz returns the Phase 1 service payload", async () => {
    const response = await apiHealthz();
    const body = await readJson(response);

    expect(response.status).toBe(200);
    expect(response.headers.get("cache-control")).toContain("no-store");
    expect(body).toMatchObject({
      ok: true,
      service: "combat-conversions-web",
      phase: 1,
    });
  });

  it("/healthz returns the same uptime payload for Better Stack", async () => {
    const response = await rootHealthz();
    const body = await readJson(response);

    expect(response.status).toBe(200);
    expect(body).toMatchObject({
      ok: true,
      service: "combat-conversions-web",
      phase: 1,
    });
  });
});
