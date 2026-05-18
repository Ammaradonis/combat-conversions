import { createHmac } from "node:crypto";

import { describe, expect, test } from "vitest";

import { verifyStripeSignature } from "./route";

describe("Stripe webhook signature verification", () => {
  test("fails closed for forged signatures", () => {
    expect(verifyStripeSignature('{"id":"evt_fake"}', "t=123,v1=forged", "secret")).toBe(false);
  });

  test("accepts a valid Stripe-style HMAC signature", () => {
    const payload = '{"id":"evt_valid"}';
    const secret = "whsec_test";
    const timestamp = "1710000000";
    const signature = createHmac("sha256", secret).update(`${timestamp}.${payload}`).digest("hex");

    expect(verifyStripeSignature(payload, `t=${timestamp},v1=${signature}`, secret)).toBe(true);
  });
});
