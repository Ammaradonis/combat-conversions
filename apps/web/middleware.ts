import { NextResponse, type NextRequest } from "next/server";

// PLAN.md §9.4 + §9.13 — Per-request CSP nonce + full security header set.
// Also keeps the E-04 chaos injection gate (Phase 1) and the §9.5 admin IP
// allow-list (Phase 9) behind environment-driven config.

const isChaos = process.env.CHAOS === "1";

// Hosts allowed inside connect-src / script-src. Centralised here so the CSP
// is the single source of truth, not strewn across components.
const SCRIPT_HOSTS = [
  "https://app.posthog.com",
  "https://challenges.cloudflare.com",
  "https://eu-assets.i.posthog.com",
];
const CONNECT_HOSTS = [
  "https://app.posthog.com",
  "https://eu-assets.i.posthog.com",
  "https://api.anthropic.com",
  "https://api.openai.com",
  "wss:",
];
const IMG_HOSTS = [
  "https://cdn.combatconversions.online",
  "https://*.combatconversions.online",
  "https://imagedelivery.net",
  "https://*.r2.cloudflarestorage.com",
];
const FRAME_HOSTS = [
  "https://*.combatconversions.online",
  "https://challenges.cloudflare.com",
];

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|monitoring|sw.js|workbox-.*\\.js|manifest.webmanifest|robots.txt|sitemap.xml|beacon/.*).*)",
  ],
};

function generateNonce(): string {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  let str = "";
  for (let i = 0; i < bytes.length; i += 1) str += String.fromCharCode(bytes[i] ?? 0);
  return btoa(str);
}

function buildCspHeader(nonce: string): string {
  // strict-dynamic relies on nonce'd scripts to spawn other scripts; we
  // therefore allow the small list of third-party hosts via script-src for
  // pre-existing integrations, then let strict-dynamic take over for any
  // dynamically loaded chunks.
  const directives = [
    `default-src 'self'`,
    `base-uri 'self'`,
    `object-src 'none'`,
    `frame-ancestors 'self'`,
    `form-action 'self'`,
    `upgrade-insecure-requests`,
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic' ${SCRIPT_HOSTS.join(" ")} 'wasm-unsafe-eval'`,
    `style-src 'self' 'nonce-${nonce}' 'unsafe-hashes'`,
    `img-src 'self' data: blob: ${IMG_HOSTS.join(" ")}`,
    `font-src 'self' data:`,
    `connect-src 'self' ${CONNECT_HOSTS.join(" ")}`,
    `frame-src 'self' ${FRAME_HOSTS.join(" ")}`,
    `worker-src 'self' blob:`,
    `manifest-src 'self'`,
    `media-src 'self' blob:`,
    `report-uri /api/csp-report`,
  ];
  return directives.join("; ");
}

function applySecurityHeaders(response: NextResponse, nonce: string, reportOnly: boolean) {
  const csp = buildCspHeader(nonce);
  if (reportOnly) {
    response.headers.set("Content-Security-Policy-Report-Only", csp);
  } else {
    response.headers.set("Content-Security-Policy", csp);
  }
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("X-Frame-Options", "DENY");
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  response.headers.set(
    "Permissions-Policy",
    "geolocation=(), camera=(), microphone=(self), interest-cohort=(), browsing-topics=()",
  );
  response.headers.set("Strict-Transport-Security", "max-age=63072000; includeSubDomains; preload");
  response.headers.set("Cross-Origin-Opener-Policy", "same-origin");
  response.headers.set("Cross-Origin-Resource-Policy", "same-site");
  response.headers.set("Trusted-Types", "default dompurify; require-trusted-types-for 'script'");
  response.headers.set("x-nonce", nonce);
  return response;
}

function ipAllowList(): string[] {
  return (process.env.ADMIN_IP_ALLOWLIST ?? "")
    .split(",")
    .map((entry) => entry.trim())
    .filter(Boolean);
}

function extractIp(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  return req.headers.get("cf-connecting-ip") ?? req.headers.get("x-real-ip") ?? "";
}

export function middleware(req: NextRequest) {
  const nonce = generateNonce();
  const requestHeaders = new Headers(req.headers);
  requestHeaders.set("x-nonce", nonce);

  // PLAN.md §9.5 — admin IP allow-list. Bypassable via magic-link cookie set
  // after email verification (Phase 9 acceptance: "overrideable via a magic
  // link to email"). The cookie is HttpOnly+Secure+SameSite=Lax.
  if (req.nextUrl.pathname.startsWith("/admin")) {
    const allowed = ipAllowList();
    const cookieOverride = req.cookies.get("cc_admin_override")?.value;
    const ip = extractIp(req);
    if (allowed.length > 0 && !allowed.includes(ip) && !cookieOverride) {
      const response = new NextResponse(
        JSON.stringify({ error: "admin_not_allowed_from_this_ip" }),
        { status: 403, headers: { "content-type": "application/json" } },
      );
      return applySecurityHeaders(response, nonce, false);
    }
  }

  if (isChaos && req.nextUrl.pathname.startsWith("/api/")) {
    const failureRate = Number(process.env.CHAOS_FAILURE_RATE ?? "0.05");
    if (Math.random() < failureRate) {
      const response = new NextResponse(JSON.stringify({ error: "chaos_injected" }), {
        status: 503,
        headers: {
          "content-type": "application/json",
          "x-chaos": "injected",
        },
      });
      return applySecurityHeaders(response, nonce, false);
    }
  }

  const reportOnly = process.env.CSP_REPORT_ONLY === "1";
  const response = NextResponse.next({ request: { headers: requestHeaders } });
  return applySecurityHeaders(response, nonce, reportOnly);
}
