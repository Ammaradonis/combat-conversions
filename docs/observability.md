# Observability — Combat Conversions

The Phase 1 observability stack is intentionally minimal but covers the four
pillars (errors, product analytics, uptime, edge perf). Phase 8 layers
LLM Observability on top via PostHog's beta product.

## Tools and what they own

|                         Tool | Owns                                                  | Cost            |
| ---------------------------: | ----------------------------------------------------- | --------------- |
|                   **Sentry** | Server-side and client-side errors, source maps       | Free 5k/mo      |
|            **PostHog Cloud** | Page views, custom events, funnels, heatmaps, surveys | Free 1M/mo      |
|             **Better Stack** | Uptime + TLS expiry alerts, status page               | Free            |
| **Cloudflare Web Analytics** | First-party Core Web Vitals at the edge               | Free            |
|                  **Checkly** | Synthetic browser checks (lead form, booking flow)    | Free 10k checks |

## Sentry

- Configs: `apps/web/sentry.{client,server,edge}.config.ts`.
- Wrapped via `withSentryConfig` in `apps/web/next.config.mjs`.
- Tunnel route `/monitoring` keeps requests on our origin (avoids ad-blocker drops).
- Smoke endpoint: `/api/sentry-test` deliberately throws to seed the inbox.

## PostHog

- Provider: `apps/web/components/posthog-provider.tsx`.
- Page view tracker: `apps/web/components/posthog-page-view.tsx` — fires `$pageview` on every App Router navigation.
- Cookieless mode by default; consent flips persistence to `localStorage` (Phase 9 / E-30).
- Phase 8 wires in LLM Observability + session recordings (gated by E-14 + E-30 consent).
- Phase 10 launch dashboards:
  - Acquisition: source/medium, referrers, geography.
  - Engagement: comparator drag rate, scroll depth, time on page.
  - Conversion: landing -> comparator -> CTA -> form -> call_booked.
  - AI usage: chat sessions, audit submissions, search queries.
  - CRM: lead score distribution, time-to-first-touch, win rate by source.
- Phase 10 feature flags: `comparator-default-mode`, `hero-copy-variant`, `cta-color-variant`, `lead-form-length`.

## Better Stack

- Seed monitors with `pnpm tsx scripts/setup-betterstack.ts` after DNS resolves.
- The seeding script also reads `SNAPSHOT_URLS` and `snapshots/*/manifest.json` so snapshot URLs are monitored every 180 seconds.
- Canonical uptime URL: `/healthz`; `/api/healthz` remains available for CI and chaos smoke tests.
- Notification routing (email + SMS) configured manually in the Better Stack dashboard.
- Status page lives at `https://status.combatconversions.online` (configured in Phase 10).

## Checkly

- Browser check 1: lead form submit creates a CRM lead.
- Browser check 2: audit submission returns the queued audit state.
- Browser check 3: `/book/founder/discovery-call` completes the booking happy path with test data.
- Checks run against production after deploy and before paid traffic changes.

## Cloudflare Web Analytics

- Enabled per-domain in the Cloudflare dashboard.
- Auto-injected script tag added by Cloudflare; no app-side wiring required.

## Verifying Phase 1 acceptance criteria

```bash
# Sentry: should appear in the inbox within 30 s
curl -i https://combatconversions.online/api/sentry-test

# PostHog: open the home page; the page view should land within 60 s
curl -i https://combatconversions.online/

# Better Stack: monitors return up
curl -i https://combatconversions.online/healthz

# Snapshot demo readiness
pnpm demo:check --project demo --base-url https://combatconversions.online
```

OpenNext Cloudflare deploy artifacts are signed with Sigstore in `.github/workflows/deploy-web.yml`
and re-verified by `.github/workflows/verify-deploy.yml` before the deployment
is accepted as healthy.
