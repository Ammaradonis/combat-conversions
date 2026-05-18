/*!
 * Combat Conversions Live Audit Beacon (PLAN.md §8.11, CIE-24).
 * Privacy: no keystroke logging, no session replay, no cross-site identity graph.
 * Uninstall: remove the <script> tag or visit beacon.combatconversions.com/uninstall.
 */
(function () {
  if (typeof window === "undefined") return;
  var script = document.currentScript || document.querySelector("script[data-token]");
  if (!script) return;
  var token = script.getAttribute("data-token");
  if (!token) return;
  var endpoint = (script.getAttribute("data-endpoint") || "https://beacon.combatconversions.com") + "/events";

  var sessionId = (function () {
    try {
      var existing = window.sessionStorage.getItem("__cc_beacon_session");
      if (existing) return existing;
      var next = ([1e7] + -1e3 + -4e3 + -8e3 + -1e11).replace(/[018]/g, function (c) {
        return (c ^ (window.crypto.getRandomValues(new Uint8Array(1))[0] & (15 >> (c / 4)))).toString(16);
      });
      window.sessionStorage.setItem("__cc_beacon_session", next);
      return next;
    } catch (e) {
      return Math.random().toString(36).slice(2);
    }
  })();

  var queue = [];
  function send(event) {
    queue.push(event);
    if (queue.length < 6) return;
    flush();
  }
  function flush() {
    if (queue.length === 0) return;
    var payload = queue.splice(0, queue.length).map(function (event) {
      event.installToken = token;
      event.sessionId = sessionId;
      return event;
    });
    try {
      navigator.sendBeacon(endpoint, new Blob([JSON.stringify(payload)], { type: "application/json" }));
    } catch (e) {
      fetch(endpoint, { method: "POST", body: JSON.stringify(payload), keepalive: true }).catch(function () {});
    }
  }
  document.addEventListener("visibilitychange", function () {
    if (document.visibilityState === "hidden") flush();
  });
  window.addEventListener("pagehide", flush);

  send({ eventName: "page_view", pagePath: location.pathname });

  document.addEventListener("click", function (event) {
    var target = event.target;
    if (!(target instanceof Element)) return;
    var cta = target.closest("[data-cc-cta], a[href*='book'], a[href*='trial'], button");
    if (!cta) return;
    send({
      eventName: "cta_click",
      pagePath: location.pathname,
      data: {
        label: cta.getAttribute("data-cc-cta") || cta.getAttribute("aria-label") || cta.textContent?.slice(0, 60) || "",
        tag: cta.tagName.toLowerCase(),
      },
    });
  });

  var deepest = 0;
  window.addEventListener("scroll", function () {
    var ratio = (window.scrollY + window.innerHeight) / Math.max(1, document.documentElement.scrollHeight);
    if (ratio > deepest + 0.1) {
      deepest = ratio;
      send({ eventName: "scroll_depth", pagePath: location.pathname, data: { ratio: Math.round(ratio * 100) } });
    }
  }, { passive: true });

  if ("PerformanceObserver" in window) {
    try {
      new PerformanceObserver(function (list) {
        var entries = list.getEntries();
        var last = entries[entries.length - 1];
        if (last) send({ eventName: "web_vital", pagePath: location.pathname, data: { metric: "LCP", value: Math.round(last.startTime) } });
      }).observe({ type: "largest-contentful-paint", buffered: true });
      new PerformanceObserver(function (list) {
        list.getEntries().forEach(function (entry) {
          send({ eventName: "web_vital", pagePath: location.pathname, data: { metric: "INP", value: Math.round(entry.duration) } });
        });
      }).observe({ type: "event", buffered: true, durationThreshold: 40 });
    } catch (e) {
      // older browsers — silently degrade
    }
  }
})();
