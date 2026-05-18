# Local development — Combat Conversions

The fast path for daily work uses **Neon dev branch + Upstash + Resend dev mode**.
All three are reachable from anywhere with no Docker required.

```bash
pnpm install
cp .env.example .env.local      # then paste credentials (or run `doppler setup`)
pnpm dev                         # starts apps/web on http://localhost:3000
```

Visit:

- `http://localhost:3000`             — placeholder home page
- `http://localhost:3000/admin`       — Payload admin (first run prompts you to create the founder user)
- `http://localhost:3000/healthz`     — public uptime probe
- `http://localhost:3000/api/healthz` — internal CI smoke probe

Cloudflare preview/deploy uses the OpenNext adapter:

```bash
pnpm --filter web run build:cf
pnpm --filter web run preview:cf
```

## Offline mode (flights, conferences, restrictive networks)

Bring up the local services and point env vars at them:

```bash
docker compose -f docker-compose.dev.yml up postgres redis pgvector-init mailpit -d
```

Then in `.env.local`:

```
DATABASE_URL=postgresql://combat:combat@localhost:5432/combat_conversions_dev
UPSTASH_REDIS_REST_URL=http://localhost:8079    # use upstash-redis-mock if needed
RESEND_API_KEY=                                  # leave blank → mailpit catches mail
```

Optional services:

| Service     | Purpose                                          | Port  |
|-------------|---------------------------------------------------|-------|
| Postgres 16 | Local DB w/ pgvector + btree_gist + pg_partman    | 5432  |
| Redis 7     | BullMQ + cache + Pub/Sub                          | 6379  |
| Toxiproxy   | Latency/loss injection for chaos scenarios (E-04) | 8474  |
| Mailpit     | Local SMTP catcher                                | 1025 / web 8025 |

## Resetting state

```bash
docker compose -f docker-compose.dev.yml down -v   # wipes named volumes
pnpm db:migrate                                     # reapply schema
pnpm db:seed                                        # reseed sample data
```

## Editor

VS Code is the preferred editor. Open the workspace root; `.vscode/settings.json`
ensures format-on-save, ESLint flat-config detection, and Tailwind class
auto-sort. Recommended extensions install automatically (you'll see a prompt
the first time).
