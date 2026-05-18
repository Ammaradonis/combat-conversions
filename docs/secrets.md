# Secrets management — Combat Conversions

> Phase 1 ships a working scaffold using the credentials in `env.txt`. Production
> secrets live in **Doppler** and are synced to **Cloudflare Workers** env vars
> per environment. Local dev reads `.env.local`. Nothing prefixed with `.env`
> is ever committed (see `.gitignore`).

## Environments

| Environment | Where it runs                              | Source of truth        |
|------------:|---------------------------------------------|-------------------------|
| `dev`       | Local laptop (`pnpm dev`)                   | `.env.local`            |
| `preview`   | Cloudflare Worker preview / staging         | Doppler `preview` config|
| `prod`      | Cloudflare Worker production                | Doppler `prod` config   |

## Doppler bootstrap (one-time)

```bash
doppler login
doppler setup --project combat-conversions --config dev
doppler secrets upload .env.local            # only on first import
doppler run -- pnpm dev                       # everyday command
```

For `preview` / `prod` configs, copy values from `.env.local` and **rotate any
secret that ever lived on a developer machine** before the first prod deploy.

## Cloudflare Workers env var sync

Doppler ships a Cloudflare integration:

1. Doppler dashboard → Integrations → Cloudflare → connect.
2. Map `prod` → `combat-conversions` Worker.
3. Map `preview` → `combat-conversions-staging` Worker.
4. Toggle "Redeploy on update" so secret rotations roll out automatically.

## Required variables

See `.env.example` at the repo root. Every variable is enumerated there with a
brief comment explaining what consumes it.

## Rotation cadence (per PLAN.md §8.5)

| Secret                    | Rotate every | Trigger              |
|--------------------------:|--------------|----------------------|
| `PAYLOAD_SECRET`          | 90 days      | Quarterly            |
| `GITHUB_WEBHOOK_SECRET`   | 90 days      | Quarterly            |
| `ANTHROPIC_API_KEY`       | 90 days      | Quarterly            |
| `OPENAI_API_KEY`          | 90 days      | Quarterly            |
| `RESEND_API_KEY`          | 180 days     | Semi-annual          |
| `STRIPE_WEBHOOK_SECRET`   | on suspicion | Stripe dashboard     |
| `CF_API_TOKEN`            | 90 days      | Quarterly            |
| `CLOUDFLARE_API_TOKEN`    | 90 days      | Quarterly            |
| `SNYK_TOKEN`              | 180 days     | Snyk dashboard       |
| `DATABASE_URL` password   | 180 days     | Neon "rotate" button |

Rotation runbook lives in `docs/security/runbook-rotate.md` (Phase 9).

## What's in `env.txt`?

`env.txt` is a developer reference dropped at project kickoff. It is in
`.gitignore`. Treat it as a working note, not a deployable artifact. The
canonical secrets surface is `.env.local` (dev) and Doppler (prod).
