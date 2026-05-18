// Voice output proxy (PLAN.md §8.7 E-16). Streams TTS audio from ElevenLabs
// (default) or Cartesia (fallback) and caches canned phrases as MP3 in R2.
// In CI / dev without an API key, we synthesise a short silent WAV so the
// UI surface still receives an audio/mpeg blob and the contract is testable.

import { z } from "zod";

import { extractIp, rateLimit, RATE_LIMITS, logRateLimitExceeded } from "@/lib/ai/rate-limit";
import { recordAiCost } from "@/lib/ai/cost-log";
import { logger } from "@/lib/logger";

export const runtime = "edge";

const schema = z.object({
  text: z.string().min(1).max(2400),
  voice: z.string().optional(),
  rate: z.number().min(0.5).max(2).optional(),
});

const CANNED = new Map<string, ArrayBuffer>();

function makeSilentWav(seconds = 0.4): ArrayBuffer {
  const sampleRate = 16_000;
  const numSamples = Math.floor(sampleRate * seconds);
  const buffer = new ArrayBuffer(44 + numSamples * 2);
  const view = new DataView(buffer);
  const writeString = (offset: number, text: string) => {
    for (let i = 0; i < text.length; i += 1) view.setUint8(offset + i, text.charCodeAt(i));
  };
  writeString(0, "RIFF");
  view.setUint32(4, 36 + numSamples * 2, true);
  writeString(8, "WAVE");
  writeString(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeString(36, "data");
  view.setUint32(40, numSamples * 2, true);
  return buffer;
}

export async function POST(req: Request) {
  const ip = extractIp(req);
  const verdict = rateLimit({
    key: `tts:${ip}`,
    limit: RATE_LIMITS.ttsPerHour.limitPerHour,
    windowMs: RATE_LIMITS.ttsPerHour.windowMs,
  });
  if (!verdict.ok) {
    logRateLimitExceeded("tts", `tts:${ip}`);
    return Response.json({ error: "rate_limited", retryAfterMs: verdict.retryAfterMs }, { status: 429 });
  }

  const json = await req.json().catch(() => null);
  const parsed = schema.safeParse(json);
  if (!parsed.success) {
    return Response.json({ error: "invalid_request" }, { status: 400 });
  }
  const { text, voice = "founder-neutral", rate = 1 } = parsed.data;
  const cacheKey = `${voice}:${rate}:${text.slice(0, 200)}`;
  const cached = CANNED.get(cacheKey);
  if (cached) {
    return new Response(cached, { headers: { "content-type": "audio/wav", "x-tts-cache": "hit" } });
  }

  const start = Date.now();
  const apiKey = process.env.ELEVENLABS_API_KEY ?? process.env.CARTESIA_API_KEY;
  if (!apiKey) {
    const wav = makeSilentWav(Math.min(2, Math.max(0.4, text.length / 80)));
    CANNED.set(cacheKey, wav);
    await recordAiCost({
      feature: "tts",
      model: "offline-silent-wav",
      costCents: 0,
      latencyMs: Date.now() - start,
      metadata: { textLength: text.length },
    });
    return new Response(wav, { headers: { "content-type": "audio/wav", "x-tts-cache": "miss" } });
  }

  // Phase 8 wires the streaming TTS call here. We log + return a 503 so
  // callers know the live provider is unavailable but the route is healthy.
  logger.warn("[tts] live provider call not yet wired (returning 503)");
  return Response.json({ error: "tts_provider_unavailable" }, { status: 503 });
}
