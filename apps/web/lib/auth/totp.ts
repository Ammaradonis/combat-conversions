// PLAN.md §9.5 — TOTP (RFC 6238) for admin 2FA. Pure-JS implementation so it
// runs on the edge runtime without a native dependency. Uses HMAC-SHA1 with
// the standard 6-digit, 30-second window. base32Decode is the minimal RFC
// 4648 subset we need for `otpauth://` URIs.

const STEP_SECONDS = 30;
const DIGITS = 6;

function base32Decode(secret: string): Uint8Array {
  const cleaned = secret.toUpperCase().replace(/=+$/, "").replace(/\s+/g, "");
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
  let bits = "";
  for (const char of cleaned) {
    const index = alphabet.indexOf(char);
    if (index < 0) throw new Error("invalid_base32");
    bits += index.toString(2).padStart(5, "0");
  }
  const bytes = new Uint8Array(Math.floor(bits.length / 8));
  for (let i = 0; i < bytes.length; i += 1) {
    bytes[i] = parseInt(bits.slice(i * 8, i * 8 + 8), 2);
  }
  return bytes;
}

async function hmacSha1(key: Uint8Array, message: Uint8Array): Promise<Uint8Array> {
  const cryptoKey = await crypto.subtle.importKey(
    "raw",
    key as unknown as BufferSource,
    { name: "HMAC", hash: "SHA-1" },
    false,
    ["sign"],
  );
  const sig = await crypto.subtle.sign("HMAC", cryptoKey, message as unknown as BufferSource);
  return new Uint8Array(sig);
}

function counterFor(now: number, step = STEP_SECONDS): Uint8Array {
  const counter = Math.floor(now / 1000 / step);
  const buf = new Uint8Array(8);
  let value = BigInt(counter);
  for (let i = 7; i >= 0; i -= 1) {
    buf[i] = Number(value & 0xffn);
    value >>= 8n;
  }
  return buf;
}

function truncate(hmac: Uint8Array): number {
  const offset = (hmac[hmac.length - 1] ?? 0) & 0x0f;
  const code =
    (((hmac[offset] ?? 0) & 0x7f) << 24) |
    (((hmac[offset + 1] ?? 0) & 0xff) << 16) |
    (((hmac[offset + 2] ?? 0) & 0xff) << 8) |
    ((hmac[offset + 3] ?? 0) & 0xff);
  return code % 10 ** DIGITS;
}

export async function generateTotp(secret: string, atMs: number = Date.now()): Promise<string> {
  const key = base32Decode(secret);
  const hmac = await hmacSha1(key, counterFor(atMs));
  return truncate(hmac).toString().padStart(DIGITS, "0");
}

export async function verifyTotp(
  secret: string,
  code: string,
  options: { window?: number; atMs?: number } = {},
): Promise<boolean> {
  const cleaned = code.trim();
  if (!/^\d{6}$/.test(cleaned)) return false;
  const window = options.window ?? 1;
  const atMs = options.atMs ?? Date.now();
  for (let drift = -window; drift <= window; drift += 1) {
    const candidate = await generateTotp(secret, atMs + drift * STEP_SECONDS * 1000);
    // Timing-safe compare.
    let mismatch = 0;
    for (let i = 0; i < DIGITS; i += 1) {
      mismatch |= candidate.charCodeAt(i) ^ cleaned.charCodeAt(i);
    }
    if (mismatch === 0) return true;
  }
  return false;
}

export function buildOtpAuthUri(args: { issuer: string; account: string; secret: string }): string {
  const params = new URLSearchParams({
    secret: args.secret,
    issuer: args.issuer,
    algorithm: "SHA1",
    digits: String(DIGITS),
    period: String(STEP_SECONDS),
  });
  return `otpauth://totp/${encodeURIComponent(args.issuer)}:${encodeURIComponent(args.account)}?${params.toString()}`;
}
