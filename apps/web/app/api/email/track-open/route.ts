import { NextResponse, type NextRequest } from "next/server";

import { db } from "@cc/db/client";
import { activities } from "@cc/db/schema";

import { recordEmailOpen } from "@/lib/crm/email";

const pixel = Buffer.from("R0lGODlhAQABAPAAAP///wAAACH5BAAAAAAALAAAAAABAAEAAAICRAEAOw==", "base64");

export async function GET(request: NextRequest) {
  const id = Number(request.nextUrl.searchParams.get("id"));
  const leadId = request.nextUrl.searchParams.get("lead");
  if (Number.isFinite(id) && id > 0) {
    await recordEmailOpen(id);
  } else if (leadId) {
    await db.insert(activities).values({ leadId, type: "email_opened", data: { source: "tracking_pixel" } });
  }
  return new NextResponse(pixel, {
    headers: {
      "Content-Type": "image/gif",
      "Cache-Control": "no-store",
    },
  });
}
