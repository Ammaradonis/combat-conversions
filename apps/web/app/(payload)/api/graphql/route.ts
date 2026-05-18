/* GraphQL endpoint is intentionally disabled (payload.config.ts → graphQL.disable=true).
   Kept here as a placeholder so accidental client traffic gets a clean 404 instead of
   spinning up the GraphQL machinery. */

export function GET() {
  return new Response("GraphQL is disabled in this deployment.", { status: 404 });
}
export function POST() {
  return new Response("GraphQL is disabled in this deployment.", { status: 404 });
}
