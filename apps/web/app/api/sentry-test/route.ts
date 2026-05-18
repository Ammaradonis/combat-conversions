// Phase 1 acceptance criterion: "Sentry captures a deliberately thrown error
// from a test route." Hit this once after deploy to seed the Sentry inbox,
// then delete or guard with an admin-only flag.

import * as Sentry from "@sentry/nextjs";

export async function GET() {
  try {
    throw new Error("[combat-conversions] sentry-test endpoint fired intentionally");
  } catch (err) {
    Sentry.captureException(err);
    return new Response(
      JSON.stringify({ ok: true, captured: true, note: "Check Sentry inbox." }),
      { status: 200, headers: { "content-type": "application/json" } },
    );
  }
}
