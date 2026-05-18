import { describe, expect, it } from "vitest";

import { timingSafeEqualHex, verifyHmacSignature } from "./webhook-signature";

describe("webhook signature verification", () => {
  it("rejects when secret is missing", async () => {
    expect(await verifyHmacSignature({ payload: "{}", signature: "sha256=abc", secret: undefined })).toBe(false);
  });

  it("rejects when signature is missing", async () => {
    expect(await verifyHmacSignature({ payload: "{}", signature: null, secret: "shh" })).toBe(false);
  });

  it("accepts a valid signature with the sha256= prefix", async () => {
    const secret = "supersecret";
    const payload = JSON.stringify({ event: "test" });
    const key = await crypto.subtle.importKey(
      "raw",
      new TextEncoder().encode(secret),
      { name: "HMAC", hash: "SHA-256" },
      false,
      ["sign"],
    );
    const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(payload));
    const hex = Array.from(new Uint8Array(sig)).map((b) => b.toString(16).padStart(2, "0")).join("");
    expect(await verifyHmacSignature({ payload, signature: `sha256=${hex}`, secret })).toBe(true);
  });

  it("rejects a mismatched signature", async () => {
    expect(
      await verifyHmacSignature({ payload: "{}", signature: "sha256=" + "0".repeat(64), secret: "supersecret" }),
    ).toBe(false);
  });

  it("timingSafeEqualHex returns false for differing lengths", () => {
    expect(timingSafeEqualHex("a", "ab")).toBe(false);
  });
});
