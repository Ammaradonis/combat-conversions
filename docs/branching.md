# Branching & release policy

> Tight loop, single trunk, predictable production. We optimize for "ship many small, reversible changes" rather than long-lived branches.

## Branches

| Branch        | Purpose                          | Auto-deploys to                       |
|--------------|----------------------------------|----------------------------------------|
| `main`       | Production trunk. Always green.  | `combatconversions.online`             |
| `dev`        | Staging integration              | `combat-conversions-staging.workers.dev` |
| `feat/<name>`| Feature work                     | Cloudflare preview + Neon branch       |
| `fix/<name>` | Bug fix                          | Same as feat                            |
| `chore/<name>`| Tooling / docs / refactors      | Same as feat                            |

## Rules

1. **No direct pushes to `main`.** Every change comes via a Pull Request.
2. **PR title** must follow Conventional Commits (`feat: …`, `fix(scope): …`).
3. **PR must pass** lint + typecheck + test + Lighthouse CI budget + axe.
4. **Squash-merge** into `main`. Commit message becomes the squashed title.
5. **Delete the branch** after merge.
6. **Auto-revert** is expected: if a deploy fails the post-deploy smoke test, the workflow opens a revert PR within 5 minutes.

## Release tagging

- Production deploys are tagged automatically: `v0.<phase>.<n>` (e.g. `v0.1.4` = Phase 1, build #4).
- Hotfixes are `v0.<phase>.<n>+hotfix.<m>`.
- Tags are signed via Sigstore cosign in CI (E-29).

## Hotfix flow

1. Branch from `main` as `fix/<short-id>`.
2. Make the fix; open a PR titled `fix: <short>` with the `hotfix` label.
3. CI runs the full pipeline; on green, squash-merge.
4. Auto-deploy + smoke test.

## When `main` breaks

1. The on-call / founder gets a Better Stack page within 60 s.
2. Open the latest deploy in Cloudflare Pages dashboard.
3. Either click "Rollback to previous deployment" (instant) or merge a revert PR (preferred for record-keeping).
4. Post-mortem in `docs/postmortems/{date}-{slug}.md`.
