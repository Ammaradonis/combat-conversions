import { describe, expect, it } from "vitest";

import { buildCacheControl, buildCacheTag, cacheHeaders } from "./matrix";

describe("cache matrix", () => {
  it("home page emits 60 s SWR + tags", () => {
    expect(buildCacheControl("home")).toBe("public, s-maxage=60, stale-while-revalidate=86400");
    expect(buildCacheTag("home")).toBe("home,projects-list");
  });

  it("work slug accepts extra slug tags", () => {
    const headers = cacheHeaders("work-slug", ["project:encinitas-bjj"]);
    expect(headers["Cache-Tag"]).toBe("project:encinitas-bjj");
    expect(headers["Cache-Control"]).toContain("s-maxage=300");
  });

  it("booking availability is private cache", () => {
    expect(buildCacheControl("booking-availability")).toBe("private, s-maxage=10");
  });

  it("no-cache disables caching entirely", () => {
    expect(buildCacheControl("no-cache")).toBe("no-store");
    expect(cacheHeaders("no-cache")["Cache-Tag"]).toBeUndefined();
  });

  it("OG image gets 30-day TTL", () => {
    expect(buildCacheControl("og-image")).toBe(
      "public, s-maxage=2592000, stale-while-revalidate=2592000",
    );
  });
});
