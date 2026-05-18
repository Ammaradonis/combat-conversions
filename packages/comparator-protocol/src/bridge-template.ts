import { PROTOCOL_VERSION, SCHEMA_HASH } from "./schema";

export const SNAPSHOT_HEADERS = `/*
  Content-Security-Policy: frame-ancestors https://combatconversions.online https://www.combatconversions.online
  X-Content-Type-Options: nosniff
  Referrer-Policy: no-referrer
  Permissions-Policy: interest-cohort=()
  Cross-Origin-Resource-Policy: cross-origin
  Cache-Control: public, max-age=300, s-maxage=86400
`;

export type BridgeTemplateOptions = {
  side?: "old" | "new" | "live";
  telemetry?: boolean;
};

export function createBridgeScript(options: BridgeTemplateOptions = {}): string {
  const side = options.side ?? "old";
  const telemetry = options.telemetry ?? true;

  return `(function () {
  if (window.parent === window) return;
  var protocolVersion = ${JSON.stringify(PROTOCOL_VERSION)};
  var schemaHash = ${JSON.stringify(SCHEMA_HASH)};
  var side = ${JSON.stringify(side)};
  var telemetryEnabled = ${JSON.stringify(telemetry)};
  var lockEnabled = true;
  var lastY = window.scrollY || 0;
  var lastTs = Date.now();
  var hoverStarts = new WeakMap();

  function docHeight() {
    return Math.max(
      document.body ? document.body.scrollHeight : 0,
      document.documentElement ? document.documentElement.scrollHeight : 0
    ) - window.innerHeight;
  }

  function scrollRatio() {
    var height = docHeight();
    return height > 0 ? Math.max(0, Math.min(1, (window.scrollY || 0) / height)) : 0;
  }

  function hash(input) {
    var value = 2166136261;
    var text = String(input || "unknown");
    for (var index = 0; index < text.length; index += 1) {
      value ^= text.charCodeAt(index);
      value = Math.imul(value, 16777619);
    }
    return "h-" + (value >>> 0).toString(16);
  }

  function selectorFor(element) {
    if (!element || !element.tagName) return "unknown";
    var role = element.getAttribute && element.getAttribute("role");
    var label = element.getAttribute && (element.getAttribute("aria-label") || element.getAttribute("data-cc-analytics"));
    return [element.tagName.toLowerCase(), role || "", label || "", element.id || "", element.className || ""].join("|");
  }

  function post(message) {
    window.parent.postMessage(Object.assign({
      protocolVersion: protocolVersion,
      schemaHash: schemaHash,
      side: side,
      ts: Date.now()
    }, message), "*");
  }

  function postScroll() {
    var now = Date.now();
    var nextY = window.scrollY || 0;
    var elapsed = Math.max(1, now - lastTs);
    var velocity = (nextY - lastY) / elapsed;
    var ratio = scrollRatio();
    post({ kind: "cc:scroll", ratio: ratio });
    if (telemetryEnabled) post({ kind: "cc:scroll-velocity", ratio: ratio, velocity: velocity });
    lastY = nextY;
    lastTs = now;
  }

  window.addEventListener("scroll", postScroll, { passive: true });

  window.addEventListener("message", function (event) {
    var data = event.data;
    if (!data || typeof data !== "object") return;
    if (data.kind === "cc:scroll-lock") {
      lockEnabled = !!data.enabled;
      return;
    }
    if (data.kind !== "cc:scroll-set" || !lockEnabled || typeof data.ratio !== "number") return;
    var ratio = Math.max(0, Math.min(1, data.ratio));
    window.scrollTo(0, docHeight() * ratio);
  });

  window.addEventListener("resize", function () {
    post({
      kind: "cc:viewport",
      width: Math.max(1, Math.round(window.innerWidth || document.documentElement.clientWidth || 1)),
      height: Math.max(1, Math.round(window.innerHeight || document.documentElement.clientHeight || 1)),
      devicePixelRatio: window.devicePixelRatio || 1
    });
  }, { passive: true });

  window.addEventListener("click", function (event) {
    var target = event.target;
    var rect = document.documentElement.getBoundingClientRect();
    var xRatio = rect.width > 0 ? Math.max(0, Math.min(1, event.clientX / rect.width)) : 0;
    var yRatio = rect.height > 0 ? Math.max(0, Math.min(1, event.clientY / rect.height)) : 0;
    if (event.altKey) {
      post({ kind: "cc:pointer", xRatio: xRatio, yRatio: yRatio, scrollRatio: scrollRatio(), altKey: true });
      return;
    }
    if (!target || !target.closest) return;
    var interactive = target.closest("a,button,[role='button'],input,select,textarea,[data-cc-cta]");
    if (!interactive && telemetryEnabled) {
      post({
        kind: "cc:dead-click",
        selectorHash: hash(selectorFor(target)),
        x: Math.round(event.clientX),
        y: Math.round(event.clientY),
        count: 1
      });
    }
  }, { passive: true });

  window.addEventListener("mouseover", function (event) {
    var target = event.target && event.target.closest ? event.target.closest("a,button,[role='button'],[data-cc-cta]") : null;
    if (target) hoverStarts.set(target, Date.now());
  }, { passive: true });

  window.addEventListener("mouseout", function (event) {
    var target = event.target && event.target.closest ? event.target.closest("a,button,[role='button'],[data-cc-cta]") : null;
    if (!target || !hoverStarts.has(target) || !telemetryEnabled) return;
    post({
      kind: "cc:cta-hover",
      selectorHash: hash(selectorFor(target)),
      x: Math.round(event.clientX),
      y: Math.round(event.clientY),
      durationMs: Date.now() - hoverStarts.get(target)
    });
    hoverStarts.delete(target);
  }, { passive: true });

  if (telemetryEnabled && "IntersectionObserver" in window) {
    var sectionObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        post({
          kind: "cc:section-visible",
          sectionHash: hash(selectorFor(entry.target)),
          visibleRatio: Math.max(0, Math.min(1, entry.intersectionRatio || 0)),
          scrollRatio: scrollRatio()
        });
      });
    }, { threshold: [0.25, 0.5, 0.75, 1] });
    Array.prototype.slice.call(document.querySelectorAll("main,section,header,footer,[data-cc-section]")).forEach(function (node) {
      sectionObserver.observe(node);
    });
  }

  post({
    kind: "cc:bridge-ready",
    protocolVersion: protocolVersion,
    schemaHash: schemaHash,
    href: window.location.href
  });
  postScroll();
})();`;
}
