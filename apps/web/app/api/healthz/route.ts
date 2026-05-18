import { createHealthResponse } from "../../../lib/health";

// API health probe for CI smoke tests and internal callers.

export async function GET() {
  return createHealthResponse();
}
