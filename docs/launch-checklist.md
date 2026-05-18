# Phase 10 Launch Checklist

Use this as the operational D-7 to D-day checklist from `PLAN.md` Phase 10.

## D-7

- Enter all public projects in Payload with old/new live snapshot URLs.
- Run `pnpm onboard-snapshot --project demo` for the demo pair and `pnpm demo:check --project demo --update-manifest`.
- Confirm Founder availability is Monday-Friday 09:00-18:00 America/Los_Angeles.
- Seed one test lead and move it through Combat CRM to a booked call.
- Verify Privacy, Terms, DSAR, cookie banner, and consent logs.

## D-5

- Verify Resend SPF, DKIM, and DMARC.
- Confirm Turnstile on audit, lead, booking, chat handoff, and DSAR forms.
- Create PostHog feature flags: `comparator-default-mode`, `hero-copy-variant`, `cta-color-variant`, `lead-form-length`.
- Tag the Sentry release and confirm `/api/sentry-test` reaches the inbox in staging.
- Seed Better Stack monitors with `pnpm tsx scripts/setup-betterstack.ts`.

## D-3

- Configure Checkly synthetic tests for lead form, audit submission, and booking happy path.
- Submit sitemap to Google Search Console and Bing Webmaster Tools.
- Verify `robots.txt`, canonical URLs, JSON-LD, and OG images on Twitter, Slack, and LinkedIn.
- Confirm all env vars are synced from Doppler to Cloudflare.
- Confirm Neon PITR is enabled and R2 lifecycle backup policy is active.

## D-1

- Tag snapshot repos `v1.0.0`.
- Run `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm db:perf`, and `pnpm demo:check --project demo`.
- Run a DR tabletop using `docs/disaster-recovery.md`.
- Freeze non-critical feature work until the first 7 days of traffic are captured.

## D-Day

- Deploy the signed Cloudflare Worker artifact.
- Verify `/healthz`, `/work/demo`, `/audit`, and `/book/founder/discovery-call`.
- Post the launch announcement.
- Start first paid-traffic campaign only after analytics events land in PostHog.
- Watch CRM, Sentry, Better Stack, and PostHog for the first two hours.

## First 7 Days

- Confirm at least one inbound lead appears in Combat CRM.
- Confirm PostHog acquisition, engagement, conversion, AI usage, and CRM dashboards have real data.
- Launch the first A/B test.
- Review `pnpm demo:check --project demo --base-url https://combatconversions.online` before every sales call.
