import { createHmac, timingSafeEqual } from "node:crypto";

import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const signature = request.headers.get("stripe-signature");
  const body = await request.text();
  const secret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!secret || !signature || !verifyStripeSignature(body, signature, secret)) {
    return NextResponse.json({ error: "invalid_signature" }, { status: 400 });
  }

  const event = JSON.parse(body) as { id?: string; type?: string };
  return NextResponse.json({ received: true, eventId: event.id, eventType: event.type });
}

export function verifyStripeSignature(payload: string, signatureHeader: string, secret: string) {
  const fields = new Map(signatureHeader.split(",").map((field) => {
    const [key, value] = field.split("=");
    return [key, value] as const;
  }));
  const timestamp = fields.get("t");
  const signature = fields.get("v1");
  if (!timestamp || !signature) return false;
  const signedPayload = `${timestamp}.${payload}`;
  const expected = createHmac("sha256", secret).update(signedPayload).digest("hex");
  return safeEqual(signature, expected);
}

function safeEqual(a: string, b: string) {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  if (left.length !== right.length) return false;
  return timingSafeEqual(left, right);
}
