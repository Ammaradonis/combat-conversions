import { z } from "zod";

export const PROTOCOL_VERSION = "1.1.0";

export const SCHEMA_DEPRECATIONS = [
  {
    field: "versionless messages",
    expiresOn: "2026-08-01",
    replacement: "Send protocolVersion with every bridge message.",
  },
] as const;

const ratio = z.number().min(0).max(1);
const side = z.enum(["old", "new", "live"]).optional();
const bridgeMeta = z.object({
  protocolVersion: z.string().optional(),
  schemaHash: z.string().optional(),
  side,
  ts: z.number().optional(),
}).strict();

export const ScrollMsg = bridgeMeta.extend({
  kind: z.literal("cc:scroll"),
  ratio,
});

export const ScrollSetMsg = bridgeMeta.extend({
  kind: z.literal("cc:scroll-set"),
  ratio,
});

export const ScrollLockMsg = bridgeMeta.extend({
  kind: z.literal("cc:scroll-lock"),
  enabled: z.boolean(),
});

export const BridgeReadyMsg = bridgeMeta.extend({
  kind: z.literal("cc:bridge-ready"),
  protocolVersion: z.string(),
  schemaHash: z.string(),
  href: z.string().optional(),
});

export const SectionVisibleMsg = bridgeMeta.extend({
  kind: z.literal("cc:section-visible"),
  sectionHash: z.string().min(1),
  visibleRatio: ratio,
  dwellMs: z.number().nonnegative().optional(),
  scrollRatio: ratio.optional(),
});

export const CtaHoverMsg = bridgeMeta.extend({
  kind: z.literal("cc:cta-hover"),
  selectorHash: z.string().min(1),
  x: z.number(),
  y: z.number(),
  durationMs: z.number().nonnegative().optional(),
});

export const ScrollVelocityMsg = bridgeMeta.extend({
  kind: z.literal("cc:scroll-velocity"),
  ratio,
  velocity: z.number(),
});

export const DeadClickMsg = bridgeMeta.extend({
  kind: z.literal("cc:dead-click"),
  selectorHash: z.string().optional(),
  x: z.number(),
  y: z.number(),
  count: z.number().int().positive().optional(),
});

export const ViewportMsg = bridgeMeta.extend({
  kind: z.literal("cc:viewport"),
  width: z.number().int().positive(),
  height: z.number().int().positive(),
  devicePixelRatio: z.number().positive().optional(),
});

export const PointerMsg = bridgeMeta.extend({
  kind: z.literal("cc:pointer"),
  xRatio: ratio,
  yRatio: ratio,
  scrollRatio: ratio,
  altKey: z.boolean().optional(),
});

export const ProtocolMsg = z.discriminatedUnion("kind", [
  ScrollMsg,
  ScrollSetMsg,
  ScrollLockMsg,
  BridgeReadyMsg,
  SectionVisibleMsg,
  CtaHoverMsg,
  ScrollVelocityMsg,
  DeadClickMsg,
  ViewportMsg,
  PointerMsg,
]);

export type ScrollMsg = z.infer<typeof ScrollMsg>;
export type ScrollSetMsg = z.infer<typeof ScrollSetMsg>;
export type ScrollLockMsg = z.infer<typeof ScrollLockMsg>;
export type BridgeReadyMsg = z.infer<typeof BridgeReadyMsg>;
export type SectionVisibleMsg = z.infer<typeof SectionVisibleMsg>;
export type CtaHoverMsg = z.infer<typeof CtaHoverMsg>;
export type ScrollVelocityMsg = z.infer<typeof ScrollVelocityMsg>;
export type DeadClickMsg = z.infer<typeof DeadClickMsg>;
export type ViewportMsg = z.infer<typeof ViewportMsg>;
export type PointerMsg = z.infer<typeof PointerMsg>;
export type ProtocolMsg = z.infer<typeof ProtocolMsg>;

export const SCHEMA_KIND_KEYS = [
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

export const SCHEMA_FINGERPRINT_INPUT = JSON.stringify({
  protocolVersion: PROTOCOL_VERSION,
  kinds: SCHEMA_KIND_KEYS,
  deprecations: SCHEMA_DEPRECATIONS,
});

export function stableHash(input: string): string {
  let hash = 0x811c9dc5;
  for (let index = 0; index < input.length; index += 1) {
    hash ^= input.charCodeAt(index);
    hash = Math.imul(hash, 0x01000193);
  }
  return `fnv1a-${(hash >>> 0).toString(16).padStart(8, "0")}`;
}

export const SCHEMA_HASH = stableHash(SCHEMA_FINGERPRINT_INPUT);

export function parseProtocolMessage(input: unknown): ProtocolMsg | null {
  const parsed = ProtocolMsg.safeParse(input);
  return parsed.success ? parsed.data : null;
}

export function assertProtocolMessage(input: unknown): ProtocolMsg {
  return ProtocolMsg.parse(input);
}
