import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const bookingId = url.searchParams.get("bookingId");
  if (!bookingId) return NextResponse.json({ error: "missing_booking" }, { status: 400 });

  return NextResponse.json({
    checkoutUrl: `https://checkout.stripe.com/c/pay/${encodeURIComponent(bookingId)}#test-mode`,
    mode: "test",
  });
}
