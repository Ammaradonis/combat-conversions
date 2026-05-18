# Disaster Recovery Runbook

Phase 10 target: RPO 1 hour, RTO 4 hours for the main site, Payload content, CRM, booking data, and snapshot demos.

## Ownership

| Role               | Owner   | Channel                              |
| ------------------ | ------- | ------------------------------------ |
| Incident commander | Founder | Better Stack alert email/SMS         |
| Database recovery  | Founder | Neon console + CLI                   |
| Snapshot recovery  | Founder | Cloudflare Pages + `pnpm demo:check` |
| Customer comms     | Founder | Resend                               |

## Backups

| System                 | Source of truth                       | Backup target                                | Frequency    | Restore test                  |
| ---------------------- | ------------------------------------- | -------------------------------------------- | ------------ | ----------------------------- |
| Neon Postgres          | Primary database                      | Neon PITR, 7-day retention                   | Continuous   | Quarterly tabletop            |
| Payload media/export   | Payload collections and uploads       | Encrypted Cloudflare R2 backup bucket        | Nightly      | Quarterly import smoke        |
| Snapshot repos         | GitHub repos and local static exports | Git tags plus R2 `backups/snapshots/` prefix | On change    | Before sales demos            |
| Worker deploy artifact | OpenNext Cloudflare artifact          | GitHub artifact signed by Sigstore           | Every deploy | Release verification workflow |
| Env vars               | Doppler                               | Doppler project history                      | On change    | Launch checklist              |

## Restore Order

1. Freeze writes: pause paid traffic, disable booking payment capture if Stripe is affected, and post an internal incident note.
2. Restore database: use Neon PITR to a timestamp before the incident, then run smoke queries against leads, bookings, projects, and scope tables.
3. Restore Payload content: import the latest encrypted R2 export if the database restore does not include the needed content.
4. Restore web deploy: redeploy the last signed Cloudflare Worker artifact from GitHub Actions.
5. Restore snapshots: run `pnpm onboard-snapshot --project demo` only for missing local mirrors; otherwise redeploy the tagged snapshot repos.
6. Verify: run `pnpm demo:check --project demo --base-url https://combatconversions.online` and check `/healthz`.
7. Reopen traffic: re-enable campaigns and booking payments after Better Stack has two consecutive green checks.

## Tabletop Drill

Run quarterly, and once before launch:

1. Pick a simulated failure: deleted project row, bad Worker deploy, broken snapshot bridge, or expired env var.
2. Record start time and expected impact.
3. Walk the restore order without touching production unless it is a scheduled drill environment.
4. Capture actual RPO/RTO, commands run, missed docs, and follow-up tasks.
5. File the result in `docs/security/threat-model-2026-Q2.md` or a dated incident note.

## Verification Commands

```bash
pnpm demo:check --project demo --update-manifest
pnpm demo:check --project demo --base-url https://combatconversions.online
curl -i https://combatconversions.online/healthz
pnpm db:perf
```

## Escalation Criteria

Escalate to a production incident if any of these stay true for more than 15 minutes:

- `/healthz` is not HTTP 200.
- Booking creation or lead capture fails.
- A live sales-demo snapshot cannot be framed.
- Neon cannot restore within the 4-hour RTO window.
- Paid traffic is active while analytics or forms are down.
