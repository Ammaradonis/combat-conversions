import { NextResponse } from "next/server";
import { z } from "zod";

const suggestSchema = z.object({
  projectId: z.string().min(1),
  projectName: z.string().optional(),
  deviceMode: z.enum(["desktop", "tablet", "mobile"]).default("desktop"),
});

export async function POST(request: Request) {
  const parsed = suggestSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: "Invalid suggestion payload." }, { status: 400 });
  }

  const { projectName = "demo academy", deviceMode } = parsed.data;
  const annotations = [
    {
      id: `ai-${Date.now()}-hero`,
      side: "new",
      x: 0.26,
      y: 0.22,
      scrollRatio: 0,
      deviceMode,
      text: `${projectName}: the trial offer is visible before the first scroll.`,
      isPublic: true,
      source: "ai",
    },
    {
      id: `ai-${Date.now()}-cta`,
      side: "new",
      x: 0.62,
      y: 0.36,
      scrollRatio: 0,
      deviceMode,
      text: "The primary CTA sits beside the value prop instead of below long copy.",
      isPublic: true,
      source: "ai",
    },
    {
      id: `ai-${Date.now()}-old-friction`,
      side: "old",
      x: 0.64,
      y: 0.5,
      scrollRatio: 0.28,
      deviceMode,
      text: "The old page separates schedule context from the action point.",
      isPublic: true,
      source: "ai",
    },
    {
      id: `ai-${Date.now()}-proof`,
      side: "new",
      x: 0.44,
      y: 0.66,
      scrollRatio: 0.58,
      deviceMode,
      text: "Trust proof appears close to the booking step, reducing objection drift.",
      isPublic: true,
      source: "ai",
    },
  ];

  return NextResponse.json({ ok: true, annotations });
}
