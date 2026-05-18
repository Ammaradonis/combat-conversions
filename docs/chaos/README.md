# Chaos / resilience harness — Combat Conversions

> Implementation of PLAN.md §1.11 (E-04). Wired in Phase 1; most scenarios
> are placeholders that activate when the corresponding feature lands in a
> later phase. The harness exists from day one so we never have to retrofit
> failure handling.

## Why this exists

Distributed systems fail in non-fun ways. By exercising failure modes on a
schedule against a non-prod environment, we catch silent regressions and prove
our recovery paths still work. The harness is also a contract: every new
feature that introduces a network dependency must register a chaos scenario.

## Running locally

```bash
pnpm chaos --list                              # see scenarios
pnpm chaos neon-cold-start                     # one scenario
pnpm chaos --all                               # full suite
CHAOS_TARGET=http://localhost:3000 pnpm chaos --all
```

## Running in CI

`.github/workflows/chaos.yml` runs the full suite nightly at 02:30 PT against
the staging Cloudflare Worker deployment. On failure it opens a triage issue
and uploads each scenario's Markdown report as an artifact (30-day retention).

## Scenarios

| ID                       | Phase active | Feature under test                              |
|--------------------------|-------------:|-------------------------------------------------|
| `neon-cold-start`        | Phase 1      | Drizzle retry wrapper                           |
| `sse-disconnect-storm`   | Phase 4      | Booking calendar real-time updates              |
| `redis-pubsub-blackhole` | Phase 4 / 5  | Real-time fanout / queue dispatch               |
| `qstash-dead-letter`     | Phase 8      | Audit job idempotency                           |
| `ai-provider-failover`   | Phase 8      | Chatbot fallback (Anthropic → GPT-4o-mini)      |
| `snapshot-404`           | Phase 6      | Comparator iframe robustness                    |
| `resend-webhook-flood`   | Phase 5      | Email threading dedupe                          |

## Safety

- The harness refuses to run against `combatconversions.online`. The forbidden
  check is hard-coded; the only override is `--force-prod` which the GitHub
  Action does not pass.
- Reports are written to `docs/chaos/{date}-{scenario}.md` and committed via
  the workflow when a chaos run identifies a regression.
- Scenarios are **idempotent** — re-running never leaves persistent state.

## Adding a new scenario

1. Add an entry to `SCENARIOS` in `scripts/chaos.ts`.
2. Add a row to the table above.
3. Wire any required infrastructure (Toxiproxy proxy, mock endpoint, etc.).
4. Verify it runs locally against `localhost:3000` and CI against staging.
