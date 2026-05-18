import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";

const stateSchema = z.object({
  sessionId: z.string().min(1),
  divider: z.number().min(0).max(100),
  mode: z.enum(["split", "tabs", "stacked", "scrubber"]),
  deviceMode: z.enum(["desktop", "tablet", "mobile"]),
  scrollRatios: z.object({ old: z.number(), new: z.number() }),
  cursor: z.object({ x: z.number(), y: z.number() }).optional(),
  updatedAt: z.number(),
});

type RoomState = z.infer<typeof stateSchema>;
const globalRooms = globalThis as typeof globalThis & { __ccCobrowseRooms?: Map<string, RoomState[]> };

function rooms() {
  globalRooms.__ccCobrowseRooms ??= new Map<string, RoomState[]>();
  return globalRooms.__ccCobrowseRooms;
}

export async function GET(_request: NextRequest, { params }: { params: Promise<{ room: string }> }) {
  const { room } = await params;
  const cutoff = Date.now() - 90_000;
  const participants = (rooms().get(room) ?? []).filter((state) => state.updatedAt > cutoff).slice(0, 5);
  rooms().set(room, participants);
  return NextResponse.json({ room, participants });
}

export async function POST(request: NextRequest, { params }: { params: Promise<{ room: string }> }) {
  const { room } = await params;
  const parsed = stateSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: "Invalid co-browse state." }, { status: 400 });
  }

  const current = rooms().get(room) ?? [];
  const next = [parsed.data, ...current.filter((state) => state.sessionId !== parsed.data.sessionId)]
    .sort((a, b) => b.updatedAt - a.updatedAt)
    .slice(0, 5);
  rooms().set(room, next);
  return NextResponse.json({ ok: true, room, participants: next });
}
