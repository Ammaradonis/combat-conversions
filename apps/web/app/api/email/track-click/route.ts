import { NextResponse, type NextRequest } from "next/server";

import { db } from "@cc/db/client";
import { activities } from "@cc/db/schema";

import { recordEmailClick } from "@/lib/crm/email";

export async function GET(request: NextRequest) {
  const id = Number(request.nextUrl.searchParams.get("id"));
  const leadId = request.nextUrl.searchParams.get("lead");
  const url = request.nextUrl.searchParams.get("url") ?? "/";
  if (Number.isFinite(id) && id > 0) {
    await recordEmailClick(id, url);
  } else if (leadId) {
    await db.insert(activities).values({ leadId, type: "email_clicked", data: { url } });
  }
  return NextResponse.redirect(safeRedirectUrl(url, request.nextUrl.origin));
}

function safeRedirectUrl(url: string, origin: string) {
  try {
    const parsed = new URL(url, origin);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return origin;
    return parsed;
  } catch {
    return origin;
  }
}
