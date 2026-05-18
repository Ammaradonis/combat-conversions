import { describe, expect, it } from "vitest";

import { buildOtpAuthUri, generateTotp, verifyTotp } from "./totp";

const SECRET = "JBSWY3DPEHPK3PXP"; // RFC 6238 test vector seed (12345678901234567890)

describe("totp", () => {
  it("generates a 6-digit code", async () => {
    const code = await generateTotp(SECRET, 1700000000_000);
    expect(code).toMatch(/^\d{6}$/);
  });

  it("verifies a freshly generated code", async () => {
    const at = 1700000000_000;
    const code = await generateTotp(SECRET, at);
    expect(await verifyTotp(SECRET, code, { atMs: at })).toBe(true);
  });

  it("rejects a 7-digit string", async () => {
    expect(await verifyTotp(SECRET, "1234567")).toBe(false);
  });

  it("rejects a code from a different window outside drift", async () => {
    const at = 1700000000_000;
    const future = at + 2 * 30_000;
    const code = await generateTotp(SECRET, at);
    expect(await verifyTotp(SECRET, code, { atMs: future, window: 0 })).toBe(false);
  });

  it("buildOtpAuthUri encodes the issuer and account", () => {
    const uri = buildOtpAuthUri({ issuer: "Combat Conversions", account: "founder@cc.online", secret: SECRET });
    expect(uri.startsWith("otpauth://totp/")).toBe(true);
    expect(uri).toContain("issuer=Combat+Conversions");
    expect(uri).toContain("secret=" + SECRET);
  });
});
