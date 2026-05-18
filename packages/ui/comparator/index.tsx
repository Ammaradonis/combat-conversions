"use client";

import * as React from "react";

import {
  Columns2,
  Eye,
  Gauge,
  Laptop,
  Layers3,
  MousePointer2,
  Pause,
  Play,
  Smartphone,
  Sparkles,
  SquareStack,
  Tablet,
  Target,
} from "lucide-react";

import { cn } from "../lib/cn";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Switch,
  Textarea,
} from "../primitives";

export type ComparatorMode = "split" | "tabs" | "stacked" | "scrubber";
export type ComparatorDevice = "desktop" | "tablet" | "mobile";
export type ComparatorSide = "old" | "new" | "live";
export type ComparatorViewMode = "design" | "conversion" | "saliency" | "annotations";

export type ComparatorAnnotation = {
  id: string;
  side: ComparatorSide;
  x: number;
  y: number;
  scrollRatio: number;
  deviceMode: ComparatorDevice;
  text: string;
  isPublic?: boolean;
  source?: "manual" | "ai";
};

export type ComparatorAggregateSpot = {
  id?: string;
  side: ComparatorSide;
  x: number;
  y: number;
  radius?: number;
  strength?: number;
  sampleSize: number;
  label?: string;
  kind?: "click" | "dead-click" | "scroll" | "rage";
};

export type ComparatorProofMetric = {
  label: string;
  before: string;
  after: string;
  delta: string;
  source: "synthetic" | "beacon" | "observed" | "modeled";
  confidence: number;
};

export type ComparatorVersion = {
  id: string;
  label: string;
  snapshotUrl: string;
  html?: string | undefined;
  versionKind?: "old" | "iteration" | "new" | "live";
};

export type ComparatorProps = {
  oldUrl?: string | undefined;
  newUrl?: string | undefined;
  beforeSrc?: string | undefined;
  afterSrc?: string | undefined;
  beforeHtml?: string | undefined;
  afterHtml?: string | undefined;
  projectId?: string | undefined;
  projectName?: string | undefined;
  defaultMode?: ComparatorMode | undefined;
  device?: ComparatorDevice | undefined;
  posterOld?: string | undefined;
  posterNew?: string | undefined;
  annotations?: ComparatorAnnotation[];
  aggregateSpots?: ComparatorAggregateSpot[];
  proofMetrics?: ComparatorProofMetric[];
  minAggregateSample?: number;
  admin?: boolean;
  enableRecording?: boolean;
  coBrowseRoom?: string;
  className?: string;
  onAnnotationCreate?: (annotation: ComparatorAnnotation) => void;
  onTelemetry?: (eventName: string, data: Record<string, unknown>) => void;
};

type FrameSide = "old" | "new";
type FrameMap<T> = Record<FrameSide, T>;

const modeOptions: Array<{ value: ComparatorMode; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { value: "split", label: "Split", icon: Columns2 },
  { value: "tabs", label: "Tabs", icon: SquareStack },
  { value: "stacked", label: "Stacked", icon: Layers3 },
  { value: "scrubber", label: "Scrubber", icon: Play },
];

const deviceOptions: Array<{ value: ComparatorDevice; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { value: "desktop", label: "Desktop", icon: Laptop },
  { value: "tablet", label: "Tablet", icon: Tablet },
  { value: "mobile", label: "Mobile", icon: Smartphone },
];

type ComparatorBridgeMessage =
  | { kind: "cc:scroll"; ratio: number; side?: ComparatorSide; protocolVersion?: string; schemaHash?: string }
  | { kind: "cc:scroll-set"; ratio: number; side?: ComparatorSide; protocolVersion?: string; schemaHash?: string }
  | { kind: "cc:scroll-lock"; enabled: boolean; side?: ComparatorSide; protocolVersion?: string; schemaHash?: string }
  | { kind: "cc:bridge-ready"; protocolVersion: string; schemaHash: string; href?: string; side?: ComparatorSide }
  | { kind: "cc:section-visible"; sectionHash: string; visibleRatio: number; scrollRatio?: number; side?: ComparatorSide }
  | { kind: "cc:cta-hover"; selectorHash: string; x: number; y: number; durationMs?: number; side?: ComparatorSide }
  | { kind: "cc:scroll-velocity"; ratio: number; velocity: number; side?: ComparatorSide }
  | { kind: "cc:dead-click"; selectorHash?: string; x: number; y: number; count?: number; side?: ComparatorSide }
  | { kind: "cc:viewport"; width: number; height: number; devicePixelRatio?: number; side?: ComparatorSide }
  | { kind: "cc:pointer"; xRatio: number; yRatio: number; scrollRatio: number; altKey?: boolean; side?: ComparatorSide };

const protocolKinds = [
  "cc:scroll",
  "cc:scroll-set",
  "cc:scroll-lock",
  "cc:bridge-ready",
  "cc:section-visible",
  "cc:cta-hover",
  "cc:scroll-velocity",
  "cc:dead-click",
  "cc:viewport",
  "cc:pointer",
] as const;

const SCHEMA_HASH = stableHash(JSON.stringify({
  protocolVersion: "1.1.0",
  kinds: protocolKinds,
  deprecations: [
    {
      field: "versionless messages",
      expiresOn: "2026-08-01",
      replacement: "Send protocolVersion with every bridge message.",
    },
  ],
}));

const overlayOptions: Array<{ value: ComparatorViewMode; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { value: "design", label: "Design", icon: Eye },
  { value: "conversion", label: "Conversion", icon: Target },
  { value: "saliency", label: "Saliency", icon: Gauge },
  { value: "annotations", label: "Notes", icon: MousePointer2 },
];

const demoBeforeHtml = `<html><head><style>body{margin:0;font-family:Arial,sans-serif;background:#f4f4f5;color:#111827}main{min-height:150vh;padding:32px}.hero{min-height:72vh}.cta{margin-top:20px;padding:10px 14px;border:1px solid #111;background:white}section{margin-top:80px;padding:24px;background:white;border:1px solid #ddd}</style></head><body><main><div class="hero"><p>Local academy</p><h1>Welcome to our school</h1><p>Schedule, price, trial class, and location are scattered across the page.</p><button class="cta">Contact us</button></div><section><h2>Class schedule</h2><p>Visitors scroll to understand beginner options.</p></section><section><h2>Trial class</h2><p>The offer appears late in the journey.</p></section></main></body></html>`;
const demoAfterHtml = `<html><head><style>body{margin:0;font-family:Arial,sans-serif;background:#fafaf7;color:#0e0e10}main{min-height:150vh;padding:32px}.hero{min-height:72vh}.cta{margin-top:20px;padding:12px 18px;border:0;border-radius:8px;background:#1a57ff;color:white}section{margin-top:80px;padding:24px;background:#fff;border:1px solid #e5e5e2}</style></head><body><main><div class="hero"><p style="color:#1a57ff">Brazilian Jiu-Jitsu in San Diego</p><h1>Book your first class today</h1><p>A focused trial path, proof points, and fast mobile booking.</p><button class="cta" data-cc-cta="trial">Start free trial</button></div><section><h2>Beginner-friendly classes</h2><p>Schedule context is paired with age bands and instructor fit.</p></section><section><h2>Proof before the form</h2><p>Parents see safety, reviews, and expectations before booking.</p></section></main></body></html>`;

function clamp(value: number, min = 0, max = 100) {
  return Math.min(max, Math.max(min, value));
}

function stableHash(input: string): string {
  let hash = 0x811c9dc5;
  for (let index = 0; index < input.length; index += 1) {
    hash ^= input.charCodeAt(index);
    hash = Math.imul(hash, 0x01000193);
  }
  return `fnv1a-${(hash >>> 0).toString(16).padStart(8, "0")}`;
}

function now() {
  return typeof performance === "undefined" ? Date.now() : performance.now();
}

function idle(callback: () => void) {
  if (typeof window === "undefined") return 0;
  const requestIdle = "requestIdleCallback" in window
    ? window.requestIdleCallback
    : (cb: IdleRequestCallback) => window.setTimeout(() => cb({ didTimeout: false, timeRemaining: () => 0 }), 1);
  return requestIdle(callback, { timeout: 600 });
}

function cancelIdle(id: number) {
  if (typeof window === "undefined" || !id) return;
  if ("cancelIdleCallback" in window) {
    window.cancelIdleCallback(id);
  } else {
    globalThis.clearTimeout(id);
  }
}

function injectBridge(html: string, side: FrameSide) {
  const script = `<script data-cc-bridge-hash="${SCHEMA_HASH}">${createClientBridgeScript(side)}</script>`;
  if (html.includes("</head>")) return html.replace("</head>", `${script}</head>`);
  return `${script}${html}`;
}

function createClientBridgeScript(side: FrameSide) {
  return `(function(){if(window.parent===window)return;var side=${JSON.stringify(side)};var lockEnabled=true;function h(){return Math.max(document.body?document.body.scrollHeight:0,document.documentElement?document.documentElement.scrollHeight:0)-window.innerHeight}function r(){var height=h();return height>0?Math.max(0,Math.min(1,(window.scrollY||0)/height)):0}function post(m){window.parent.postMessage(Object.assign({protocolVersion:"1.1.0",schemaHash:${JSON.stringify(SCHEMA_HASH)},side:side,ts:Date.now()},m),"*")}function hash(input){var value=2166136261;var text=String(input||"unknown");for(var index=0;index<text.length;index+=1){value^=text.charCodeAt(index);value=Math.imul(value,16777619)}return"h-"+(value>>>0).toString(16)}function selectorFor(el){if(!el||!el.tagName)return"unknown";return[el.tagName.toLowerCase(),el.id||"",el.className||"",el.getAttribute&&el.getAttribute("data-cc-analytics")||""].join("|")}var lastY=window.scrollY||0;var lastTs=Date.now();function onScroll(){var nextY=window.scrollY||0;var elapsed=Math.max(1,Date.now()-lastTs);var ratio=r();post({kind:"cc:scroll",ratio:ratio});post({kind:"cc:scroll-velocity",ratio:ratio,velocity:(nextY-lastY)/elapsed});lastY=nextY;lastTs=Date.now()}window.addEventListener("scroll",onScroll,{passive:true});window.addEventListener("message",function(event){var data=event.data;if(!data||typeof data!=="object")return;if(data.kind==="cc:scroll-lock"){lockEnabled=!!data.enabled;return}if(data.kind!=="cc:scroll-set"||!lockEnabled||typeof data.ratio!=="number")return;window.scrollTo(0,h()*Math.max(0,Math.min(1,data.ratio)))});window.addEventListener("resize",function(){post({kind:"cc:viewport",width:Math.max(1,Math.round(window.innerWidth||1)),height:Math.max(1,Math.round(window.innerHeight||1)),devicePixelRatio:window.devicePixelRatio||1})},{passive:true});window.addEventListener("click",function(event){var rect=document.documentElement.getBoundingClientRect();var xRatio=rect.width>0?Math.max(0,Math.min(1,event.clientX/rect.width)):0;var yRatio=rect.height>0?Math.max(0,Math.min(1,event.clientY/rect.height)):0;if(event.altKey){post({kind:"cc:pointer",xRatio:xRatio,yRatio:yRatio,scrollRatio:r(),altKey:true});return}var target=event.target;if(target&&target.closest&&!target.closest("a,button,[role='button'],input,select,textarea,[data-cc-cta]"))post({kind:"cc:dead-click",selectorHash:hash(selectorFor(target)),x:Math.round(event.clientX),y:Math.round(event.clientY),count:1})},{passive:true});if("IntersectionObserver"in window){var observer=new IntersectionObserver(function(entries){entries.forEach(function(entry){if(!entry.isIntersecting)return;post({kind:"cc:section-visible",sectionHash:hash(selectorFor(entry.target)),visibleRatio:Math.max(0,Math.min(1,entry.intersectionRatio||0)),scrollRatio:r()})})},{threshold:[0.25,0.5,0.75,1]});Array.prototype.slice.call(document.querySelectorAll("main,section,header,footer,[data-cc-section]")).forEach(function(node){observer.observe(node)})}post({kind:"cc:bridge-ready",protocolVersion:"1.1.0",schemaHash:${JSON.stringify(SCHEMA_HASH)},href:window.location.href});onScroll();})();`;
}

function useVisible<T extends HTMLElement>() {
  const ref = React.useRef<T | null>(null);
  const [visible, setVisible] = React.useState(false);

  React.useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) setVisible(true);
      },
      { threshold: 0.5, rootMargin: "160px" },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return [ref, visible] as const;
}

function useControlledDevice(device?: ComparatorDevice) {
  const [internalDevice, setInternalDevice] = React.useState<ComparatorDevice>(device ?? "desktop");

  React.useEffect(() => {
    if (device) {
      setInternalDevice(device);
      return;
    }
    const query = window.matchMedia("(max-width: 767px)");
    const update = () => setInternalDevice(query.matches ? "mobile" : "desktop");
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, [device]);

  return [internalDevice, setInternalDevice] as const;
}

export function Comparator({
  oldUrl,
  newUrl,
  beforeSrc,
  afterSrc,
  beforeHtml = demoBeforeHtml,
  afterHtml = demoAfterHtml,
  projectId = "demo",
  projectName = "Demo academy",
  defaultMode,
  device,
  annotations = [],
  aggregateSpots = [],
  proofMetrics = [],
  minAggregateSample = 30,
  admin = false,
  enableRecording = false,
  coBrowseRoom,
  className,
  onAnnotationCreate,
  onTelemetry,
}: ComparatorProps) {
  const beforeUrl = oldUrl ?? beforeSrc;
  const afterUrl = newUrl ?? afterSrc;
  const [rootRef, visible] = useVisible<HTMLDivElement>();
  const [hydrated, setHydrated] = React.useState(false);
  const [mode, setMode] = React.useState<ComparatorMode>(defaultMode ?? "split");
  const [deviceMode, setDeviceMode] = useControlledDevice(device);
  const [activeTab, setActiveTab] = React.useState<FrameSide>("old");
  const [divider, setDivider] = React.useState(50);
  const [overlayMode, setOverlayMode] = React.useState<ComparatorViewMode>("design");
  const [annotationDrafts, setAnnotationDrafts] = React.useState<ComparatorAnnotation[]>(annotations);
  const [editingId, setEditingId] = React.useState<string | null>(null);
  const [annotationsEnabled, setAnnotationsEnabled] = React.useState(false);
  const [playing, setPlaying] = React.useState(false);
  const [bridgeReady, setBridgeReady] = React.useState<FrameMap<boolean>>({ old: false, new: false });
  const [scrollRatios, setScrollRatios] = React.useState<FrameMap<number>>({ old: 0, new: 0 });
  const [recordingState, setRecordingState] = React.useState<"off" | "rrweb" | "fallback">("off");
  const frameRefs = React.useRef<FrameMap<HTMLIFrameElement | null>>({ old: null, new: null });
  const rootStyleRef = React.useRef<HTMLDivElement | null>(null);
  const loadStartRef = React.useRef<FrameMap<number>>({ old: now(), new: now() });
  const suppressScrollRef = React.useRef<Partial<FrameMap<number>>>({});
  const dragStartRef = React.useRef<number | null>(null);
  const dragPathRef = React.useRef<number[]>([]);
  const recordingEventsRef = React.useRef<unknown[]>([]);
  const sessionIdRef = React.useRef(`cc-${Math.random().toString(36).slice(2)}-${Date.now().toString(36)}`);

  React.useEffect(() => setAnnotationDrafts(annotations), [annotations]);

  React.useEffect(() => {
    if (defaultMode) return;
    const query = window.matchMedia("(max-width: 767px)");
    const update = () => setMode(query.matches ? "stacked" : "split");
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, [defaultMode]);

  React.useEffect(() => {
    if (!visible) return;
    const id = idle(() => {
      loadStartRef.current = { old: now(), new: now() };
      setHydrated(true);
      prefetch(beforeUrl);
      prefetch(afterUrl);
    });
    return () => cancelIdle(id);
  }, [afterUrl, beforeUrl, visible]);

  const track = React.useCallback(
    (eventName: string, data: Record<string, unknown> = {}) => {
      const payload = {
        projectId,
        sessionId: sessionIdRef.current,
        mode,
        deviceMode,
        ...data,
      };
      onTelemetry?.(eventName, payload);
      recordingEventsRef.current.push({ type: eventName, data: payload, timestamp: Date.now() });
      const posthog = (window as unknown as { posthog?: { capture?: (name: string, data: Record<string, unknown>) => void } }).posthog;
      posthog?.capture?.(eventName, payload);
      if (eventName.startsWith("cc:") || eventName.startsWith("comparator_") || eventName === "iframe_loaded") {
        void fetch("/api/comparator/telemetry", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ eventName, ...payload }),
          keepalive: true,
        }).catch(() => undefined);
      }
    },
    [deviceMode, mode, onTelemetry, projectId],
  );

  React.useEffect(() => {
    const handler = (event: MessageEvent) => {
      const message = parseProtocolMessage(event.data);
      if (!message) return;
      const side = sideFromMessage(message, event, frameRefs.current);
      if (!side) return;

      if (message.kind === "cc:bridge-ready") {
        setBridgeReady((current) => ({ ...current, [side]: true }));
        track("cc:bridge_ready", { side, protocolVersion: message.protocolVersion, schemaHash: message.schemaHash });
        return;
      }

      if (message.kind === "cc:scroll") {
        const suppressed = suppressScrollRef.current[side];
        if (typeof suppressed === "number" && Math.abs(suppressed - message.ratio) < 0.002) {
          delete suppressScrollRef.current[side];
          return;
        }
        setScrollRatios((current) => ({ ...current, [side]: message.ratio }));
        const other = side === "old" ? "new" : "old";
        postToFrame(frameRefs.current[other], { kind: "cc:scroll-set", ratio: message.ratio });
        suppressScrollRef.current[other] = message.ratio;
        return;
      }

      if (message.kind === "cc:pointer" && admin && message.altKey) {
        createAnnotation(side, message.xRatio, message.yRatio, message.scrollRatio);
        return;
      }

      if (message.kind !== "cc:scroll-set" && message.kind !== "cc:scroll-lock") {
        track(message.kind, normalizeBridgeMessage(message, side));
      }
    };

    window.addEventListener("message", handler);
    return () => window.removeEventListener("message", handler);
  }, [admin, track]);

  React.useEffect(() => {
    if (!playing || mode !== "scrubber") return;
    let raf = 0;
    const started = now();
    const tick = () => {
      const elapsed = now() - started;
      const ratio = (Math.sin((elapsed / 5000) * Math.PI * 2 - Math.PI / 2) + 1) / 2;
      setDividerRatio(5 + ratio * 90, false);
      if (elapsed < 5000) {
        raf = window.requestAnimationFrame(tick);
      } else {
        setPlaying(false);
        track("comparator_scrubber_played", { durationMs: Math.round(elapsed) });
      }
    };
    raf = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(raf);
  }, [mode, playing, track]);

  React.useEffect(() => {
    if (!enableRecording || !hydrated) return;
    let stop: (() => void) | undefined;
    let interval = 0;
    let cancelled = false;

    async function startRecording() {
      const rrweb = await optionalImport<{ record?: (opts: Record<string, unknown>) => (() => void) | undefined }>("rrweb");
      if (cancelled) return;
      if (rrweb?.record) {
        stop = rrweb.record({
          emit(event: unknown) {
            recordingEventsRef.current.push(event);
          },
          checkoutEveryNms: 30000,
          maskAllInputs: true,
          recordCanvas: false,
        });
        setRecordingState("rrweb");
      } else {
        setRecordingState("fallback");
      }
      interval = window.setInterval(() => flushRecording(projectId, sessionIdRef.current, recordingEventsRef.current.splice(0)), 30000);
    }

    void startRecording();
    return () => {
      cancelled = true;
      stop?.();
      if (interval) window.clearInterval(interval);
      void flushRecording(projectId, sessionIdRef.current, recordingEventsRef.current.splice(0));
    };
  }, [enableRecording, hydrated, projectId]);

  React.useEffect(() => {
    if (!coBrowseRoom || !hydrated) return;
    const interval = window.setInterval(() => {
      void fetch(`/api/comparator/cobrowse/${encodeURIComponent(coBrowseRoom)}`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          sessionId: sessionIdRef.current,
          divider,
          mode,
          deviceMode,
          scrollRatios,
          updatedAt: Date.now(),
        }),
      }).catch(() => undefined);
    }, 750);
    return () => window.clearInterval(interval);
  }, [coBrowseRoom, deviceMode, divider, hydrated, mode, scrollRatios]);

  function setDividerRatio(next: number, commit = true) {
    const clamped = clamp(next, 5, 95);
    rootStyleRef.current?.style.setProperty("--split", `${clamped}%`);
    if (commit) setDivider(clamped);
  }

  function pointerToRatio(clientX: number) {
    const rect = rootStyleRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0) return divider;
    return ((clientX - rect.left) / rect.width) * 100;
  }

  function beginDrag(event: React.PointerEvent<HTMLDivElement>) {
    event.currentTarget.setPointerCapture(event.pointerId);
    dragStartRef.current = now();
    dragPathRef.current = [divider];
    setDividerRatio(pointerToRatio(event.clientX));
  }

  function moveDrag(event: React.PointerEvent<HTMLDivElement>) {
    if (dragStartRef.current === null) return;
    const next = clamp(pointerToRatio(event.clientX), 5, 95);
    dragPathRef.current.push(next);
    setDividerRatio(next, false);
  }

  function endDrag(event: React.PointerEvent<HTMLDivElement>) {
    if (dragStartRef.current === null) return;
    const finalRatio = clamp(pointerToRatio(event.clientX), 5, 95);
    const dragDuration = Math.round(now() - dragStartRef.current);
    dragStartRef.current = null;
    setDividerRatio(finalRatio);
    track("comparator_dragged", {
      finalRatio,
      dragDuration,
      dividerPath: compressPath(dragPathRef.current),
    });
  }

  function keyboardDivider(event: React.KeyboardEvent<HTMLDivElement>) {
    const step = event.key === "PageUp" || event.key === "PageDown" ? 10 : 1;
    if (event.key === "ArrowLeft" || event.key === "PageDown") {
      event.preventDefault();
      setDividerRatio(divider - step);
    }
    if (event.key === "ArrowRight" || event.key === "PageUp") {
      event.preventDefault();
      setDividerRatio(divider + step);
    }
  }

  function changeMode(next: ComparatorMode) {
    setMode(next);
    track("comparator_mode_changed", { newMode: next });
  }

  function changeDevice(next: ComparatorDevice) {
    setDeviceMode(next);
    postToFrame(frameRefs.current.old, { kind: "cc:scroll-lock", enabled: true });
    postToFrame(frameRefs.current.new, { kind: "cc:scroll-lock", enabled: true });
    track("comparator_device_changed", { newDevice: next });
  }

  function handleLoad(side: FrameSide) {
    postToFrame(frameRefs.current[side], { kind: "cc:scroll-lock", enabled: true });
    track("iframe_loaded", { side, loadTimeMs: Math.round(now() - loadStartRef.current[side]) });
  }

  async function createAnnotation(side: FrameSide, x: number, y: number, scrollRatio: number) {
    const annotation: ComparatorAnnotation = {
      id: `draft-${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`,
      side,
      x: clamp(x, 0, 1),
      y: clamp(y, 0, 1),
      scrollRatio: clamp(scrollRatio, 0, 1),
      deviceMode,
      text: "New annotation",
      isPublic: admin,
      source: "manual",
    };
    setAnnotationsEnabled(true);
    setOverlayMode("annotations");
    setAnnotationDrafts((current) => [...current, annotation]);
    setEditingId(annotation.id);
    onAnnotationCreate?.(annotation);
    track("comparator_annotation_created", { side, x: annotation.x, y: annotation.y, scrollRatio });

    if (projectId && projectId !== "demo") {
      void fetch("/api/comparator/annotations", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ projectId, annotation }),
      }).catch(() => undefined);
    }
  }

  async function suggestAnnotations() {
    const response = await fetch("/api/comparator/annotations/suggest", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ projectId, projectName, deviceMode }),
    }).catch(() => null);
    const payload = response ? ((await response.json().catch(() => null)) as { annotations?: ComparatorAnnotation[] } | null) : null;
    const suggested = payload?.annotations ?? defaultSuggestedAnnotations(deviceMode);
    setAnnotationsEnabled(true);
    setOverlayMode("annotations");
    setAnnotationDrafts((current) => [...current, ...suggested]);
    track("comparator_annotations_suggested", { count: suggested.length });
  }

  const liveBeforeHtml = beforeUrl ? undefined : injectBridge(beforeHtml, "old");
  const liveAfterHtml = afterUrl ? undefined : injectBridge(afterHtml, "new");
  const publicAnnotations = annotationDrafts.filter((annotation) => admin || annotation.isPublic);
  const safeAggregateSpots = aggregateSpots.filter((spot) => spot.sampleSize >= minAggregateSample || admin);
  const splitMode = mode === "split" || mode === "scrubber";

  return (
    <section ref={rootRef} className={cn("grid gap-3", className)} data-visual-target="comparator-shell">
      <a href="#after-comparator" className="sr-only focus:not-sr-only focus:rounded-md focus:bg-accent focus:px-3 focus:py-2 focus:text-bg">
        Skip past comparator
      </a>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <ControlGroup label="Comparator mode">
            {modeOptions.map(({ value, label, icon: Icon }) => (
              <IconButton key={value} label={label} selected={mode === value} onClick={() => changeMode(value)}>
                <Icon className="size-4" />
              </IconButton>
            ))}
          </ControlGroup>
          <ControlGroup label="Device frame">
            {deviceOptions.map(({ value, label, icon: Icon }) => (
              <IconButton key={value} label={label} selected={deviceMode === value} onClick={() => changeDevice(value)}>
                <Icon className="size-4" />
              </IconButton>
            ))}
          </ControlGroup>
          <ControlGroup label="Comparator overlay">
            {overlayOptions.map(({ value, label, icon: Icon }) => (
              <IconButton key={value} label={label} selected={overlayMode === value} onClick={() => setOverlayMode(value)}>
                <Icon className="size-4" />
              </IconButton>
            ))}
          </ControlGroup>
        </div>
        <div className="flex items-center gap-3 text-xs text-muted">
          <span className="inline-flex items-center gap-1">
            <span className={cn("size-2 rounded-full", bridgeReady.old && bridgeReady.new ? "bg-accent" : "bg-border")} />
            Live bridge
          </span>
          {recordingState !== "off" ? <Badge variant="outline">{recordingState === "rrweb" ? "rrweb recording" : "event recording"}</Badge> : null}
          <label className="inline-flex items-center gap-2">
            Notes
            <Switch checked={annotationsEnabled} onCheckedChange={setAnnotationsEnabled} aria-label="Toggle annotations" />
          </label>
          {admin ? (
            <Button size="sm" variant="outline" onClick={suggestAnnotations}>
              <Sparkles className="size-4" />
              Suggest pins
            </Button>
          ) : null}
        </div>
      </div>

      {mode === "tabs" ? (
        <div className="inline-flex w-fit rounded-md border border-border bg-bg p-1 shadow-soft" role="tablist" aria-label="Comparator sides">
          <button type="button" role="tab" aria-selected={activeTab === "old"} className={tabClass(activeTab === "old")} onClick={() => setActiveTab("old")}>
            Before
          </button>
          <button type="button" role="tab" aria-selected={activeTab === "new"} className={tabClass(activeTab === "new")} onClick={() => setActiveTab("new")}>
            After
          </button>
        </div>
      ) : null}

      <div
        ref={rootStyleRef}
        className={cn(
          "relative overflow-hidden rounded-md border border-border bg-accent-soft shadow-soft",
          mode === "stacked" ? "grid gap-3 border-0 bg-transparent shadow-none" : "aspect-[16/10]",
          deviceMode === "mobile" && mode !== "stacked" && "mx-auto aspect-[9/16] max-h-[760px] max-w-[430px]",
          deviceMode === "tablet" && mode !== "stacked" && "mx-auto aspect-[4/5] max-h-[820px] max-w-[760px]",
        )}
        style={{ "--split": `${divider}%` } as React.CSSProperties}
        data-visual-target="comparator"
        data-mode={mode}
        data-device={deviceMode}
      >
        {hydrated ? (
          <>
            {mode === "stacked" ? (
              <StackedFrames
                activeTab={activeTab}
                beforeUrl={beforeUrl}
                afterUrl={afterUrl}
                beforeHtml={liveBeforeHtml}
                afterHtml={liveAfterHtml}
                deviceMode={deviceMode}
                frameRefs={frameRefs}
                onLoad={handleLoad}
              />
            ) : (
              <SplitFrames
                activeTab={activeTab}
                beforeUrl={beforeUrl}
                afterUrl={afterUrl}
                beforeHtml={liveBeforeHtml}
                afterHtml={liveAfterHtml}
                deviceMode={deviceMode}
                frameRefs={frameRefs}
                mode={mode}
                onLoad={handleLoad}
              />
            )}
            {splitMode ? (
              <div
                role="separator"
                aria-label="Drag before and after divider"
                aria-orientation="vertical"
                aria-valuemin={5}
                aria-valuemax={95}
                aria-valuenow={Math.round(divider)}
                tabIndex={0}
                onPointerDown={beginDrag}
                onPointerMove={moveDrag}
                onPointerUp={endDrag}
                onPointerCancel={endDrag}
                onKeyDown={keyboardDivider}
                className="absolute inset-y-0 z-30 flex w-8 -translate-x-1/2 cursor-ew-resize items-center justify-center touch-none focus:outline-none"
                style={{ left: "var(--split)" }}
              >
                <span className="h-full w-px bg-accent shadow-[0_0_0_1px_rgba(26,87,255,0.25)]" />
                <span className="absolute rounded-full border border-border bg-bg px-2 py-1 text-xs font-semibold text-fg shadow-soft">
                  {Math.round(divider)}
                </span>
              </div>
            ) : null}
            <ComparatorOverlays
              mode={overlayMode}
              annotationsEnabled={annotationsEnabled}
              annotations={publicAnnotations}
              editingId={editingId}
              deviceMode={deviceMode}
              scrollRatios={scrollRatios}
              aggregateSpots={safeAggregateSpots}
              minAggregateSample={minAggregateSample}
              onEdit={setEditingId}
              onUpdate={(id, text) => {
                setAnnotationDrafts((current) => current.map((annotation) => (annotation.id === id ? { ...annotation, text } : annotation)));
              }}
            />
          </>
        ) : (
          <div className="absolute inset-0 grid place-items-center bg-accent-soft text-sm font-medium text-accent">
            Loading live preview
          </div>
        )}
      </div>

      {mode === "scrubber" ? (
        <div className="flex flex-wrap items-center gap-3 rounded-md border border-border bg-bg p-3 shadow-soft">
          <Button size="icon" variant="outline" aria-label={playing ? "Pause scrubber" : "Play scrubber"} onClick={() => setPlaying((value) => !value)}>
            {playing ? <Pause className="size-4" /> : <Play className="size-4" />}
          </Button>
          <input
            aria-label="Scrub before and after divider"
            type="range"
            min={5}
            max={95}
            value={divider}
            onKeyDown={(event) => {
              if (event.code === "Space") {
                event.preventDefault();
                setPlaying((value) => !value);
              }
            }}
            onChange={(event) => {
              const next = Number(event.currentTarget.value);
              setDividerRatio(next);
              track("comparator_dragged", { finalRatio: next, dragDuration: 0, input: "scrubber" });
            }}
            className="min-w-52 flex-1 accent-accent"
          />
        </div>
      ) : null}

      {proofMetrics.length > 0 ? <ProofMetricRail metrics={proofMetrics} /> : null}
      <div id="after-comparator" />
    </section>
  );
}

function SplitFrames({
  activeTab,
  beforeUrl,
  afterUrl,
  beforeHtml,
  afterHtml,
  deviceMode,
  frameRefs,
  mode,
  onLoad,
}: {
  activeTab: FrameSide;
  beforeUrl: string | undefined;
  afterUrl: string | undefined;
  beforeHtml: string | undefined;
  afterHtml: string | undefined;
  deviceMode: ComparatorDevice;
  frameRefs: React.MutableRefObject<FrameMap<HTMLIFrameElement | null>>;
  mode: ComparatorMode;
  onLoad: (side: FrameSide) => void;
}) {
  const tabs = mode === "tabs";
  return (
    <>
      <FramePane label="Before" side="old" deviceMode={deviceMode} hidden={tabs && activeTab !== "old"}>
        <LiveFrame
          ref={(node) => {
            frameRefs.current.old = node;
          }}
          title="Old version of client site"
          src={beforeUrl}
          srcDoc={beforeHtml}
          onLoad={() => onLoad("old")}
        />
      </FramePane>
      <FramePane label="After" side="new" deviceMode={deviceMode} hidden={tabs && activeTab !== "new"} clipped={!tabs}>
        <LiveFrame
          ref={(node) => {
            frameRefs.current.new = node;
          }}
          title="New version of client site"
          src={afterUrl}
          srcDoc={afterHtml}
          onLoad={() => onLoad("new")}
        />
      </FramePane>
    </>
  );
}

function StackedFrames({
  beforeUrl,
  afterUrl,
  beforeHtml,
  afterHtml,
  deviceMode,
  frameRefs,
  onLoad,
}: {
  activeTab: FrameSide;
  beforeUrl: string | undefined;
  afterUrl: string | undefined;
  beforeHtml: string | undefined;
  afterHtml: string | undefined;
  deviceMode: ComparatorDevice;
  frameRefs: React.MutableRefObject<FrameMap<HTMLIFrameElement | null>>;
  onLoad: (side: FrameSide) => void;
}) {
  const afterRef = React.useRef<HTMLDivElement | null>(null);
  return (
    <div className="grid gap-3">
      <FramePane label="Before" side="old" deviceMode={deviceMode} stacked>
        <LiveFrame
          ref={(node) => {
            frameRefs.current.old = node;
          }}
          title="Old version of client site"
          src={beforeUrl}
          srcDoc={beforeHtml}
          onLoad={() => onLoad("old")}
        />
      </FramePane>
      <Button className="sticky top-20 z-20 w-fit justify-self-end" size="sm" onClick={() => afterRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })}>
        Jump to After
      </Button>
      <div ref={afterRef}>
        <FramePane label="After" side="new" deviceMode={deviceMode} stacked>
          <LiveFrame
            ref={(node) => {
              frameRefs.current.new = node;
            }}
            title="New version of client site"
            src={afterUrl}
            srcDoc={afterHtml}
            onLoad={() => onLoad("new")}
          />
        </FramePane>
      </div>
    </div>
  );
}

function FramePane({
  label,
  side,
  deviceMode,
  children,
  clipped = false,
  hidden = false,
  stacked = false,
}: {
  label: string;
  side: FrameSide;
  deviceMode: ComparatorDevice;
  children: React.ReactNode;
  clipped?: boolean;
  hidden?: boolean;
  stacked?: boolean;
}) {
  return (
    <div
      className={cn(
        stacked ? "relative aspect-[16/10] overflow-hidden rounded-md border border-border bg-bg shadow-soft" : "absolute inset-0 overflow-hidden bg-bg",
        clipped && "clip-after",
        hidden && "pointer-events-none opacity-0",
        deviceMode !== "desktop" && "grid place-items-center bg-fg/5 p-3",
      )}
      style={clipped ? { clipPath: "inset(0 0 0 var(--split))" } : undefined}
      data-side={side}
    >
      <Badge variant={side === "old" ? "outline" : "secondary"} className="absolute left-3 top-3 z-20 bg-bg/90 backdrop-blur">
        {label}
      </Badge>
      <div
        className={cn(
          "size-full overflow-hidden bg-bg",
          deviceMode === "tablet" && "aspect-[4/5] h-full max-h-full w-auto rounded-[10px] border-8 border-fg shadow-overlay",
          deviceMode === "mobile" && "aspect-[9/16] h-full max-h-full w-auto rounded-[24px] border-[10px] border-fg shadow-overlay",
        )}
      >
        {children}
      </div>
    </div>
  );
}

const LiveFrame = React.forwardRef<HTMLIFrameElement, React.IframeHTMLAttributes<HTMLIFrameElement>>(
  ({ className, ...props }, ref) => (
    <iframe
      ref={ref}
      loading="lazy"
      sandbox="allow-scripts allow-same-origin allow-forms"
      referrerPolicy="no-referrer"
      className={cn("size-full border-0 bg-accent-soft", className)}
      {...props}
    />
  ),
);
LiveFrame.displayName = "LiveFrame";

function ComparatorOverlays({
  mode,
  annotationsEnabled,
  annotations,
  editingId,
  deviceMode,
  scrollRatios,
  aggregateSpots,
  minAggregateSample,
  onEdit,
  onUpdate,
}: {
  mode: ComparatorViewMode;
  annotationsEnabled: boolean;
  annotations: ComparatorAnnotation[];
  editingId: string | null;
  deviceMode: ComparatorDevice;
  scrollRatios: FrameMap<number>;
  aggregateSpots: ComparatorAggregateSpot[];
  minAggregateSample: number;
  onEdit: (id: string | null) => void;
  onUpdate: (id: string, text: string) => void;
}) {
  const showAggregates = mode === "conversion";
  const showSaliency = mode === "saliency";
  const showAnnotations = annotationsEnabled || mode === "annotations";
  return (
    <div className="pointer-events-none absolute inset-0 z-40">
      {showAggregates ? <AggregateOverlay spots={aggregateSpots} minSample={minAggregateSample} /> : null}
      {showSaliency ? <SaliencyOverlay /> : null}
      {showAnnotations ? (
        <svg className="absolute inset-0 size-full overflow-visible" aria-hidden={!showAnnotations}>
          {annotations.map((annotation, index) => {
            if (annotation.deviceMode !== deviceMode && annotation.deviceMode !== "desktop") return null;
            const scrollRatio = scrollRatios[annotation.side === "new" || annotation.side === "live" ? "new" : "old"];
            const y = annotation.y * 100 + (annotation.scrollRatio - scrollRatio) * 100;
            if (y < -12 || y > 112) return null;
            return (
              <g key={annotation.id} className="pointer-events-auto cursor-pointer" onClick={() => onEdit(annotation.id)}>
                <circle cx={`${annotation.x * 100}%`} cy={`${y}%`} r="13" className="fill-accent stroke-bg stroke-2" />
                <text x={`${annotation.x * 100}%`} y={`${y}%`} textAnchor="middle" dominantBaseline="central" className="fill-bg text-[11px] font-bold">
                  {index + 1}
                </text>
              </g>
            );
          })}
        </svg>
      ) : null}
      {showAnnotations ? (
        <div className="absolute inset-0">
          {annotations.map((annotation) => {
            if (annotation.id !== editingId) return null;
            const frameSide: FrameSide = annotation.side === "old" ? "old" : "new";
            const scrollRatio = scrollRatios[frameSide];
            const y = annotation.y * 100 + (annotation.scrollRatio - scrollRatio) * 100;
            return (
              <div
                key={annotation.id}
                className="pointer-events-auto absolute z-50 w-72 -translate-x-1/2 rounded-md border border-border bg-bg p-3 shadow-overlay"
                style={{ left: `${annotation.x * 100}%`, top: `${clamp(y, 4, 84)}%` }}
              >
                <Textarea value={annotation.text} onChange={(event) => onUpdate(annotation.id, event.currentTarget.value)} rows={3} />
                <div className="mt-2 flex justify-end gap-2">
                  <Button size="sm" variant="ghost" onClick={() => onEdit(null)}>
                    Done
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}

function AggregateOverlay({ spots, minSample }: { spots: ComparatorAggregateSpot[]; minSample: number }) {
  if (spots.length === 0) {
    return (
      <div className="absolute right-3 top-3 rounded-md border border-border bg-bg/90 px-3 py-2 text-xs font-medium text-muted shadow-soft backdrop-blur">
        Aggregates unlock at {minSample}+ samples.
      </div>
    );
  }
  return (
    <div className="absolute inset-0">
      {spots.map((spot, index) => (
        <div
          key={spot.id ?? `${spot.side}-${index}`}
          className={cn(
            "absolute -translate-x-1/2 -translate-y-1/2 rounded-full blur-md",
            spot.kind === "dead-click" ? "bg-oxblood/55" : "bg-accent/45",
          )}
          style={{
            left: `${spot.x * 100}%`,
            top: `${spot.y * 100}%`,
            width: `${(spot.radius ?? 0.12) * 100}%`,
            aspectRatio: "1",
            opacity: clamp((spot.strength ?? 0.65) * 100, 25, 90) / 100,
          }}
        />
      ))}
    </div>
  );
}

function SaliencyOverlay() {
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);
  const [ready, setReady] = React.useState(false);

  React.useEffect(() => {
    let cancelled = false;
    const id = window.setTimeout(() => {
      if (cancelled) return;
      drawSaliency(canvasRef.current);
      setReady(true);
      void optionalImport("@tensorflow/tfjs").catch(() => undefined);
    }, 180);
    return () => {
      cancelled = true;
      window.clearTimeout(id);
    };
  }, []);

  return (
    <div className="absolute inset-0 bg-bg/5" data-saliency-ready={ready ? "true" : "false"}>
      <canvas ref={canvasRef} className="size-full opacity-85 mix-blend-multiply" aria-label="Ghost Dojo saliency overlay" role="img" />
    </div>
  );
}

function drawSaliency(canvas: HTMLCanvasElement | null) {
  if (!canvas) return;
  const rect = canvas.getBoundingClientRect();
  const scale = window.devicePixelRatio || 1;
  canvas.width = Math.max(1, Math.round(rect.width * scale));
  canvas.height = Math.max(1, Math.round(rect.height * scale));
  const context = canvas.getContext("2d");
  if (!context) return;
  context.clearRect(0, 0, canvas.width, canvas.height);
  context.globalCompositeOperation = "screen";
  const spots = [
    { x: 0.28, y: 0.22, radius: 0.24, color: "122, 31, 43" },
    { x: 0.68, y: 0.38, radius: 0.2, color: "26, 87, 255" },
    { x: 0.52, y: 0.72, radius: 0.28, color: "26, 87, 255" },
  ];
  for (const spot of spots) {
    const x = spot.x * canvas.width;
    const y = spot.y * canvas.height;
    const radius = spot.radius * Math.max(canvas.width, canvas.height);
    const gradient = context.createRadialGradient(x, y, 0, x, y, radius);
    gradient.addColorStop(0, `rgba(${spot.color}, 0.72)`);
    gradient.addColorStop(1, `rgba(${spot.color}, 0)`);
    context.fillStyle = gradient;
    context.beginPath();
    context.arc(x, y, radius, 0, Math.PI * 2);
    context.fill();
  }
}

function ProofMetricRail({ metrics }: { metrics: ComparatorProofMetric[] }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3" data-visual-target="proof-delta-rail">
      {metrics.map((metric) => (
        <Card key={metric.label}>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between gap-3">
              <Badge variant="outline">{metric.source}</Badge>
              <span className="text-xs font-medium text-muted">{metric.confidence}% confidence</span>
            </div>
            <CardTitle className="text-base">{metric.label}</CardTitle>
            <CardDescription>
              {metric.before} to {metric.after}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="font-display text-3xl font-semibold text-accent">{metric.delta}</div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export function ComparatorTimeline({
  projectId = "demo",
  versions,
  defaultPair,
  className,
}: {
  projectId?: string;
  versions: ComparatorVersion[];
  defaultPair?: [string, string];
  className?: string;
}) {
  const initialLeft = defaultPair?.[0] ?? versions[0]?.id ?? "";
  const initialRight = defaultPair?.[1] ?? versions[1]?.id ?? versions[0]?.id ?? "";
  const [leftId, setLeftId] = React.useState(initialLeft);
  const [rightId, setRightId] = React.useState(initialRight);
  const left = versions.find((version) => version.id === leftId) ?? versions[0];
  const right = versions.find((version) => version.id === rightId) ?? versions[1] ?? versions[0];

  if (!left || !right) return null;

  return (
    <div className={cn("grid gap-3", className)} data-visual-target="comparator-timeline">
      <div className="flex flex-wrap items-center gap-2 rounded-md border border-border bg-bg p-2 shadow-soft">
        {versions.map((version, index) => {
          const next = versions[index + 1] ?? version;
          return (
            <button
              key={version.id}
              type="button"
              className={cn(
                "rounded-md px-3 py-2 text-sm font-medium transition",
                left.id === version.id && right.id === next.id ? "bg-accent text-bg" : "text-muted hover:bg-accent-soft hover:text-fg",
              )}
              onClick={() => {
                setLeftId(version.id);
                setRightId(next.id);
              }}
            >
              {version.label}
            </button>
          );
        })}
      </div>
      <Comparator
        projectId={projectId}
        oldUrl={left.snapshotUrl || undefined}
        newUrl={right.snapshotUrl || undefined}
        beforeHtml={left.html}
        afterHtml={right.html}
        projectName={`${left.label} vs ${right.label}`}
      />
    </div>
  );
}

export const ComparatorFrame = Comparator;

function ControlGroup({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div role="radiogroup" aria-label={label} className="inline-flex rounded-md border border-border bg-bg p-1 shadow-soft">
      {children}
    </div>
  );
}

function IconButton({
  label,
  selected,
  onClick,
  children,
}: {
  label: string;
  selected: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-label={label}
      aria-checked={selected}
      title={label}
      onClick={onClick}
      className={cn(
        "inline-flex size-9 items-center justify-center rounded-md text-sm transition",
        selected ? "bg-accent text-bg" : "text-muted hover:bg-accent-soft hover:text-fg",
      )}
    >
      {children}
    </button>
  );
}

function tabClass(active: boolean) {
  return cn("rounded-md px-3 py-1.5 text-sm font-medium transition", active ? "bg-accent text-bg" : "text-muted hover:bg-accent-soft hover:text-fg");
}

function parseProtocolMessage(input: unknown): ComparatorBridgeMessage | null {
  if (!input || typeof input !== "object" || !("kind" in input)) return null;
  const candidate = input as Record<string, unknown>;
  if (!protocolKinds.includes(candidate["kind"] as (typeof protocolKinds)[number])) return null;
  switch (candidate["kind"]) {
    case "cc:scroll":
    case "cc:scroll-set":
      return typeof candidate["ratio"] === "number" ? (candidate as ComparatorBridgeMessage) : null;
    case "cc:scroll-lock":
      return typeof candidate["enabled"] === "boolean" ? (candidate as ComparatorBridgeMessage) : null;
    case "cc:bridge-ready":
      return typeof candidate["protocolVersion"] === "string" && typeof candidate["schemaHash"] === "string" ? (candidate as ComparatorBridgeMessage) : null;
    case "cc:section-visible":
      return typeof candidate["sectionHash"] === "string" && typeof candidate["visibleRatio"] === "number" ? (candidate as ComparatorBridgeMessage) : null;
    case "cc:cta-hover":
      return typeof candidate["selectorHash"] === "string" && typeof candidate["x"] === "number" && typeof candidate["y"] === "number" ? (candidate as ComparatorBridgeMessage) : null;
    case "cc:scroll-velocity":
      return typeof candidate["ratio"] === "number" && typeof candidate["velocity"] === "number" ? (candidate as ComparatorBridgeMessage) : null;
    case "cc:dead-click":
      return typeof candidate["x"] === "number" && typeof candidate["y"] === "number" ? (candidate as ComparatorBridgeMessage) : null;
    case "cc:viewport":
      return typeof candidate["width"] === "number" && typeof candidate["height"] === "number" ? (candidate as ComparatorBridgeMessage) : null;
    case "cc:pointer":
      return typeof candidate["xRatio"] === "number" && typeof candidate["yRatio"] === "number" && typeof candidate["scrollRatio"] === "number" ? (candidate as ComparatorBridgeMessage) : null;
    default:
      return null;
  }
}

function sideFromMessage(message: ComparatorBridgeMessage, event: MessageEvent, frames: FrameMap<HTMLIFrameElement | null>): FrameSide | null {
  if (message.side === "old") return "old";
  if (message.side === "new" || message.side === "live") return "new";
  if (event.source === frames.old?.contentWindow) return "old";
  if (event.source === frames.new?.contentWindow) return "new";
  return null;
}

function postToFrame(frame: HTMLIFrameElement | null, message: Extract<ComparatorBridgeMessage, { kind: "cc:scroll-set" | "cc:scroll-lock" }>) {
  frame?.contentWindow?.postMessage(message, "*");
}

function normalizeBridgeMessage(message: ComparatorBridgeMessage, side: FrameSide): Record<string, unknown> {
  return {
    side,
    ...message,
  };
}

function prefetch(url?: string) {
  if (!url || typeof document === "undefined") return;
  const link = document.createElement("link");
  link.rel = "prefetch";
  link.href = url;
  link.as = "document";
  document.head.appendChild(link);
}

function compressPath(path: number[]) {
  if (path.length <= 12) return path.map((value) => Math.round(value));
  const stride = Math.ceil(path.length / 12);
  return path.filter((_, index) => index % stride === 0).slice(0, 12).map((value) => Math.round(value));
}

async function optionalImport<T = unknown>(specifier: string): Promise<T | null> {
  try {
    const dynamicImport = new Function("specifier", "return import(specifier)") as (specifier: string) => Promise<T>;
    return await dynamicImport(specifier);
  } catch {
    return null;
  }
}

async function flushRecording(projectId: string, sessionId: string, events: unknown[]) {
  if (events.length === 0) return;
  await fetch("/api/comparator/recording", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      projectId,
      sessionId,
      events,
      durationMs: 30000,
    }),
    keepalive: true,
  }).catch(() => undefined);
}

function defaultSuggestedAnnotations(deviceMode: ComparatorDevice): ComparatorAnnotation[] {
  return [
    {
      id: `ai-${Date.now()}-1`,
      side: "new",
      x: 0.28,
      y: 0.24,
      scrollRatio: 0,
      deviceMode,
      text: "Lead offer and action are visible in the first viewport.",
      isPublic: true,
      source: "ai",
    },
    {
      id: `ai-${Date.now()}-2`,
      side: "old",
      x: 0.68,
      y: 0.46,
      scrollRatio: 0.32,
      deviceMode,
      text: "The original flow makes visitors hunt for the trial path.",
      isPublic: true,
      source: "ai",
    },
    {
      id: `ai-${Date.now()}-3`,
      side: "new",
      x: 0.58,
      y: 0.62,
      scrollRatio: 0.58,
      deviceMode,
      text: "Proof and booking context stay close to the decision moment.",
      isPublic: true,
      source: "ai",
    },
  ];
}
