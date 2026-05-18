import { NextResponse } from "next/server";

import { sweepExpiredHolds } from "@/lib/booking/store";

export async function POST() {
  const expired = sweepExpiredHolds();
  return NextResponse.json({ expired: expired.length });
}
