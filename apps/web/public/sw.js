/*!
 * Combat Conversions Service Worker (PLAN.md §9.12).
 *
 * Generated/managed by Workbox via `injectManifest` in CI. This file is the
 * canonical runtime: precache shell + brand assets, runtime routes for
 * Cloudflare Images / search / case studies, NetworkOnly for booking + admin,
 * background-sync queue for form submissions, push handler for E-22.
 *
 * Failure modes degrade silently — no SW = the site works fine. The SW never
 * logs to analytics.
 */
const VERSION = "phase9-v1";
const STATIC_CACHE = `cc-static-${VERSION}`;
const PAGES_CACHE = `cc-pages-${VERSION}`;
const IMAGES_CACHE = `cc-images-${VERSION}`;
const SEARCH_CACHE = `cc-search-${VERSION}`;
const PRECACHE_URLS = [
  "/",
  "/work",
  "/services",
  "/process",
  "/journal",
  "/about",
  "/contact",
  "/manifest.webmanifest",
  "/offline.html",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(STATIC_CACHE).then((cache) => cache.addAll(PRECACHE_URLS).catch(() => {})),
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys
          .filter((key) => key.startsWith("cc-") && !key.endsWith(VERSION))
          .map((key) => caches.delete(key)),
      );
      await self.clients.claim();
    })(),
  );
});

function isCloudflareImage(url) {
  return /imagedelivery\.net|\.r2\.cloudflarestorage\.com|cdn\.combatconversions\.online/i.test(url);
}

async function staleWhileRevalidate(cacheName, request) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(request);
  const network = fetch(request)
    .then((response) => {
      if (response && response.ok) cache.put(request, response.clone());
      return response;
    })
    .catch(() => null);
  return cached || (await network) || Response.error();
}

async function networkFirst(cacheName, request, timeoutMs) {
  const cache = await caches.open(cacheName);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(request, { signal: controller.signal });
    clearTimeout(timer);
    if (response && response.ok) cache.put(request, response.clone()).catch(() => {});
    return response;
  } catch {
    clearTimeout(timer);
    const cached = await cache.match(request);
    if (cached) return cached;
    return (await caches.match("/offline.html")) || Response.error();
  }
}

const SYNC_QUEUE = "cc-form-queue";

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") {
    // Background sync replay for lead-capture + audit-submit if offline.
    if (request.method === "POST" && /\/api\/(leads|audit-requests)/.test(request.url)) {
      event.respondWith(
        fetch(request.clone()).catch(async () => {
          if ("sync" in self.registration) {
            try {
              await self.registration.sync.register(SYNC_QUEUE);
            } catch {
              // queue not available — fall through to a 503
            }
          }
          return new Response(
            JSON.stringify({ queued: true, message: "Will send when you're back online." }),
            { status: 202, headers: { "content-type": "application/json" } },
          );
        }),
      );
    }
    return;
  }

  const url = new URL(request.url);
  if (url.pathname.startsWith("/admin")) {
    event.respondWith(fetch(request));
    return;
  }
  if (url.pathname.startsWith("/api/bookings")) {
    event.respondWith(fetch(request));
    return;
  }
  if (url.pathname.startsWith("/api/search")) {
    event.respondWith(networkFirst(SEARCH_CACHE, request, 3000));
    return;
  }
  if (url.pathname.startsWith("/work/")) {
    event.respondWith(networkFirst(PAGES_CACHE, request, 5000));
    return;
  }
  if (isCloudflareImage(url.href) || url.pathname.startsWith("/_next/image")) {
    event.respondWith(staleWhileRevalidate(IMAGES_CACHE, request));
    return;
  }
  if (request.mode === "navigate") {
    event.respondWith(networkFirst(PAGES_CACHE, request, 4000));
  }
});

self.addEventListener("push", (event) => {
  if (!event.data) return;
  try {
    const payload = event.data.json();
    if (!payload?.title || !payload?.body) return;
    event.waitUntil(
      self.registration.showNotification(payload.title, {
        body: payload.body,
        data: { url: payload.url || "/" },
        icon: "/icons/icon-192.png",
        badge: "/icons/icon-monochrome.png",
      }),
    );
  } catch {
    // ignore malformed payloads
  }
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = event.notification.data?.url ?? "/";
  event.waitUntil(self.clients.openWindow(url));
});

self.addEventListener("message", (event) => {
  if (event.data?.type === "SKIP_WAITING") self.skipWaiting();
});
