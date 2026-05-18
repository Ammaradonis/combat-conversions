# Security posture — Combat Conversions

> Implementation of PLAN.md §1.12 (E-29 kickoff). The full SLSA L3 + network
> egress allow-list lands in §9.14 (Phase 9). This file tracks what's in place
> today and what's slated.

## Day-1 controls (Phase 1)

| Control                          | Tool / mechanism                                  | Where wired              |
|---------------------------------|----------------------------------------------------|--------------------------|
| Lockfile integrity              | `pnpm install --frozen-lockfile`                  | `.github/workflows/ci.yml` |
| OSS vuln scan                   | `pnpm audit --audit-level=high`                    | `.github/workflows/security.yml` |
| Snyk open-source scan           | `snyk test --all-projects --severity-threshold=high` | `security.yml`         |
| Dependency review (PRs)         | `actions/dependency-review-action@v4`              | `security.yml`           |
| OpenSSF Scorecard               | `ossf/scorecard-action`                           | `security.yml` (weekly + main) |
| Gitleaks (PR + pre-commit)      | `gitleaks/gitleaks-action@v2`                      | `security.yml` + `.husky/pre-commit` |
| Socket.dev (PRs)                | `SocketDev/socket-security-action`                 | `security.yml`           |
| Sigstore deploy signing         | OpenNext Worker artifact + `cosign verify-blob`   | `deploy-web.yml` + `verify-deploy.yml` |
| SBOM (CycloneDX)                | `@cyclonedx/cyclonedx-npm` + R2 archival           | `security.yml` (main)    |
| Renovate / Dependabot           | `dependabot.yml` weekly                           | `.github/dependabot.yml` |
| Secret-scan push protection     | GitHub-native secret scanning                      | repo settings            |
| Lifecycle scripts blocked       | `.npmrc` `ignore-scripts=true` + allow-list       | repo root                |

## Slated (Phase 9 — §9.14)

- SLSA L3 build provenance via `slsa-github-generator`
- Network-egress allow-list in CI runners (`step-security/harden-runner`)
- Trusted-Types policy with DOMPurify
- CSP nonce-based hardening (E-28)
- Quarterly threat-model review (STRIDE)

## Reporting a vulnerability

Email `security@combatconversions.online` with reproduction steps. We respond
within 24 hours. Do not file public GitHub issues for security reports.

## Scorecard tracking

Latest weekly scorecard results live as a SARIF upload in the GitHub Code
scanning tab and as an artifact named `scorecard-{run_id}`.
