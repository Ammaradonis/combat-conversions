import { createHealthResponse } from "../../lib/health";

// Canonical uptime probe from PLAN.md Phase 1 §1.8.

export async function GET() {
  return createHealthResponse();
}
