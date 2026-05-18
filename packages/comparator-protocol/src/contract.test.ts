import { runInNewContext } from "node:vm";

import { describe, expect, it } from "vitest";

import {
  PROTOCOL_VERSION,
  SCHEMA_HASH,
  createBridgeScript,
  parseProtocolMessage,
} from "./index";

type Listener = (event: { data?: unknown }) => void;

function createFakeBridge(side: "old" | "new" = "old") {
  const listeners = new Map<string, Listener[]>();
  const posted: unknown[] = [];
  const windowRef = {
    parent: {
      postMessage(message: unknown) {
        posted.push(message);
      },
    },
    innerHeight: 500,
    innerWidth: 800,
    scrollY: 0,
    devicePixelRatio: 1,
    location: { href: `https://${side}.combatconversions.online` },
    addEventListener(type: string, handler: Listener) {
      const current = listeners.get(type) ?? [];
      current.push(handler);
      listeners.set(type, current);
    },
    scrollTo(_x: number, y: number) {
      windowRef.scrollY = y;
    },
  };

  const documentRef = {
    body: { scrollHeight: 1500 },
    documentElement: {
      scrollHeight: 1500,
      clientWidth: 800,
      clientHeight: 500,
      getBoundingClientRect: () => ({ width: 800, height: 500 }),
    },
    querySelectorAll: () => [],
  };

  runInNewContext(createBridgeScript({ side }), {
    window: windowRef,
    document: documentRef,
    Date,
    Math,
    Object,
    WeakMap,
    Array,
  });

  function dispatch(type: string, event: { data?: unknown } = {}) {
    for (const listener of listeners.get(type) ?? []) listener(event);
  }

  return { dispatch, posted, windowRef };
}

describe("comparator bridge protocol contract", () => {
  it("accepts every parent and bridge payload kind", () => {
    const validMessages = [
      { kind: "cc:scroll", ratio: 0.4 },
      { kind: "cc:scroll-set", ratio: 0.4 },
      { kind: "cc:scroll-lock", enabled: true },
      { kind: "cc:bridge-ready", protocolVersion: PROTOCOL_VERSION, schemaHash: SCHEMA_HASH },
      { kind: "cc:section-visible", sectionHash: "h-abc", visibleRatio: 0.75 },
      { kind: "cc:cta-hover", selectorHash: "h-abc", x: 10, y: 12, durationMs: 150 },
      { kind: "cc:scroll-velocity", ratio: 0.6, velocity: 0.12 },
      { kind: "cc:dead-click", selectorHash: "h-abc", x: 10, y: 12, count: 1 },
      { kind: "cc:viewport", width: 390, height: 844, devicePixelRatio: 3 },
      { kind: "cc:pointer", xRatio: 0.25, yRatio: 0.3, scrollRatio: 0.5, altKey: true },
    ];

    for (const message of validMessages) {
      expect(parseProtocolMessage(message)?.kind).toBe(message.kind);
    }
  });

  it("round-trips bridge scroll messages and drops unknown parent payloads", () => {
    const bridge = createFakeBridge("old");
    expect(bridge.posted.some((message) => parseProtocolMessage(message)?.kind === "cc:bridge-ready")).toBe(true);

    bridge.windowRef.scrollY = 250;
    bridge.dispatch("scroll");
    const scroll = bridge.posted.map(parseProtocolMessage).find((message) => message?.kind === "cc:scroll" && message.ratio === 0.25);
    expect(scroll).toMatchObject({ kind: "cc:scroll", ratio: 0.25, side: "old" });

    bridge.dispatch("message", { data: { kind: "cc:scroll-set", ratio: 0.75 } });
    expect(bridge.windowRef.scrollY).toBe(750);

    bridge.dispatch("message", { data: { kind: "cc:unknown", ratio: 0 } });
    expect(bridge.windowRef.scrollY).toBe(750);
  });

  it("fails schema drift when payloads add fields outside the schema", () => {
    const drifted = parseProtocolMessage({
      kind: "cc:scroll",
      ratio: 0.2,
      unversionedField: "drift",
    });
    expect(drifted).toBeNull();
  });
});
