# OpenSSF Scorecard — placeholder

The first weekly scorecard run will populate this file via a follow-up PR
opened by the security workflow. Until then, this is the canonical link to
the live SARIF results in GitHub Code Scanning.

- Workflow: `.github/workflows/security.yml` → `scorecard` job
- Schedule: every Monday 09:00 UTC + every push to `main`
- View results: GitHub repo → **Security** tab → Code scanning → Scorecard

## Target metrics (Phase 1 baseline → Phase 9 target)

| Check                  | Phase 1 baseline | Phase 9 target |
|------------------------|------------------|----------------|
| Branch-Protection      | 6/10             | 10/10          |
| Code-Review            | 6/10             | 10/10          |
| Dependency-Update-Tool | 10/10            | 10/10          |
| Maintained             | 10/10            | 10/10          |
| Pinned-Dependencies    | 0/10             | 9/10           |
| Token-Permissions      | 5/10             | 10/10          |
| Vulnerabilities        | 10/10            | 10/10          |
| SAST                   | 5/10             | 9/10           |
