# Threat model — 2026 Q2

PLAN.md §9.14. STRIDE-based quarterly review.

| Date           | 2026-05-18                       |
| -------------- | -------------------------------- |
| Owner          | Combat Conversions founder       |
| Scope          | apps/web, audit-worker, beacon   |
| Prior review   | n/a (first formal pass)          |
| Next review    | 2026-08-18                       |

## Assets

| Asset                | Sensitivity        | Storage                                  |
| -------------------- | ------------------ | ---------------------------------------- |
| Lead PII             | High               | Neon Postgres (`leads`)                  |
| Audit reports        | Medium             | Neon (`audit_requests`), R2 screenshots  |
| Chat transcripts     | Medium             | Neon (`chat_messages`)                   |
| Snapshot HTML        | Public             | Cloudflare Pages / R2                    |
| Admin credentials    | Critical           | Payload `users` (bcrypt) + TOTP secret   |
| API keys             | Critical           | Doppler → Cloudflare env                 |

## STRIDE

### Spoofing
- **Threat**: Attacker forges admin login.
- **Mitigation**: Turnstile + Upstash Ratelimit + TOTP (§9.5). IP allow-list overridable via magic link.

### Tampering
- **Threat**: Editor modifies audit log to cover unauthorised access.
- **Mitigation**: `audit_log` collection is read-only via Payload access, no UI mutation. Postgres trigger to deny `UPDATE`/`DELETE` is documented for Phase 10.

### Repudiation
- **Threat**: User denies a DSAR request was filed.
- **Mitigation**: `dsar_requests` append-only with `privacy_audit_log` trigger (§9.15).

### Information disclosure
- **Threat**: PostHog session replay records sensitive PII.
- **Mitigation**: rrweb is consent-gated; PII fields wear `data-cc-redact` so the recorder strips them.

### Denial of service
- **Threat**: Audit endpoint hit by botnet to consume Claude tokens.
- **Mitigation**: 1/IP/hr + email gating + $25/day budget guard (§8.6).

### Elevation of privilege
- **Threat**: Compromised npm dependency installs a postinstall script that exfiltrates env.
- **Mitigation**: `.npmrc` sets `ignore-scripts=true`; only the documented allow-list runs lifecycle scripts. Egress allow-list (§9.14) blocks unknown outbound calls in CI.

## Action items (next quarter)
- Wire a Postgres `BEFORE UPDATE OR DELETE` trigger on `audit_log` denying writes.
- Add Cloudflare WAF rate-limit rules mirroring the in-app Upstash thresholds.
- Pen-test booking flow with focus on IDOR on `/booking/[token]`.
- Document a tabletop incident drill for the founder.
