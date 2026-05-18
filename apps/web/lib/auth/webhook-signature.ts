// PLAN.md §9.7 — HMAC-SHA256 webhook signature verification.
//
// Used by /api/webhooks/github and /api/webhooks/resend. Performs a
// timing-safe comparison so signature mismatch responses can't be timed.

const encoder = new TextEncoder();

export type VerifyArgs = {
  payload: string;
  signature: string | null | undefined;
  secret: string | undefined;
  prefix?: string;
};

export async function verifyHmacSignature({ payload, signature, secret, prefix = "sha256=" }: VerifyArgs): Promise<boolean> {
  if (!secret || !signature) return false;
  const cleaned = signature.startsWith(prefix) ? signature.slice(prefix.length) : signature;
  const expected = await hmacSha256Hex(secret, payload);
  return timingSafeEqualHex(cleaned, expected);
}

async function hmacSha256Hex(secret: string, payload: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = await crypto.subtle.sign("HMAC", key, encoder.encode(payload));
  return Array.from(new Uint8Array(sig))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

export function timingSafeEqualHex(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let mismatch = 0;
  for (let i = 0; i < a.length; i += 1) {
    mismatch |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return mismatch === 0;
}
