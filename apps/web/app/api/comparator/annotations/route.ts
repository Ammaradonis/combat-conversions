import { and, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";

import { db, dbReplica } from "@cc/db/client";
import { comparatorAnnotations } from "@cc/db/schema";

const uuidSchema = z.string().uuid();

const annotationSchema = z.object({
  id: z.string().optional(),
  side: z.enum(["old", "new", "live"]),
  x: z.number().min(0).max(1),
  y: z.number().min(0).max(1),
  scrollRatio: z.number().min(0).max(1),
  deviceMode: z.enum(["desktop", "tablet", "mobile"]),
  text: z.string().min(1),
  isPublic: z.boolean().optional(),
  source: z.enum(["manual", "ai"]).optional(),
});

const createSchema = z.object({
  projectId: z.string().min(1),
  annotation: annotationSchema,
});

export async function GET(request: Request) {
  const url = new URL(request.url);
  const projectId = url.searchParams.get("projectId");
  const publicOnly = url.searchParams.get("publicOnly") !== "false";

  if (!projectId || !uuidSchema.safeParse(projectId).success) {
    return NextResponse.json({ annotations: [] });
  }

  const rows = await dbReplica
    .select()
    .from(comparatorAnnotations)
    .where(
      publicOnly
        ? and(eq(comparatorAnnotations.projectId, projectId), eq(comparatorAnnotations.isPublic, true))
        : eq(comparatorAnnotations.projectId, projectId),
    )
    .catch(() => []);

  return NextResponse.json({ annotations: rows });
}

export async function POST(request: Request) {
  const parsed = createSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: "Invalid annotation payload." }, { status: 400 });
  }

  const { projectId, annotation } = parsed.data;
  if (!uuidSchema.safeParse(projectId).success) {
    return NextResponse.json({ ok: true, annotation });
  }

  const rows = await db
    .insert(comparatorAnnotations)
    .values({
      projectId,
      side: annotation.side,
      x: String(annotation.x),
      y: String(annotation.y),
      scrollRatio: String(annotation.scrollRatio),
      deviceMode: annotation.deviceMode,
      text: annotation.text,
      source: annotation.source ?? "manual",
      isPublic: annotation.isPublic ?? false,
    })
    .returning()
    .catch(() => []);

  return NextResponse.json({ ok: true, annotation: rows[0] ?? annotation });
}
