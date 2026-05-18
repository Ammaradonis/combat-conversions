import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";

export type SignedTokenPayload = {
  sub: string;
  exp: number;
  ipHash?: string;
  uaHash?: string;
  [key: string]: string | number | boolean | undefined;
};

export function randomToken(bytes = 24) {
  return randomBytes(bytes).toString("base64url");
}

export function signToken(payload: SignedTokenPayload, secret: string) {
  const encodedPayload = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const signature = createHmac("sha256", secret).update(encodedPayload).digest("base64url");
  return `${encodedPayload}.${signature}`;
}

export function verifyToken(token: string, secret: string, nowSeconds = Math.floor(Date.now() / 1000)) {
  const [encodedPayload, signature] = token.split(".");
  if (!encodedPayload || !signature) return null;
  const expected = createHmac("sha256", secret).update(encodedPayload).digest("base64url");
  if (!safeEqual(signature, expected)) return null;
  const payload = JSON.parse(Buffer.from(encodedPayload, "base64url").toString("utf8")) as SignedTokenPayload;
  if (payload.exp <= nowSeconds) return null;
  return payload;
}

export function hashBinding(value: string, secret: string) {
  return createHmac("sha256", secret).update(value).digest("base64url");
}

function safeEqual(a: string, b: string) {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  if (left.length !== right.length) return false;
  return timingSafeEqual(left, right);
}
