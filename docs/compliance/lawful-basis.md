# Lawful basis registry

PLAN.md §9.15. Every data type Combat Conversions processes has a documented
legal basis. Reviewed quarterly.

| Data type | Lawful basis | Retention | Notes |
| --- | --- | --- | --- |
| Lead form submissions | Contract (pre-contractual measures) | 24 months from last activity | Required to respond to inquiries. |
| Audit request URL + email | Contract | 12 months (24 if converted) | Free service the lead explicitly asks for. |
| Chat transcripts | Legitimate interest (improve product) + consent (cross-device persist) | 18 months | Consent flag stored alongside each conversation. |
| rrweb session recordings | Consent (`recordings`) | 90 days unless pinned | Explicit opt-in via cookie banner. |
| Lighthouse + UX metrics | Legitimate interest (operations, debugging) | Aggregated; no PII | Retained indefinitely as aggregates. |
| Cookie consent decisions | Legal obligation (GDPR Art. 7) | 5 years | `consent_log` row per category per session. |
| DSAR requests | Legal obligation (GDPR Art. 15-17) | 5 years | Append-only `privacy_audit_log`. |
| Bookings | Contract + legal (tax record) | 7 years | |
| SMS reminders | Consent (booking confirmation includes opt-in) | 12 months | Opt-out via STOP keyword. |
| Audit-worker screenshots | Contract | 90 days | Stored in R2 with a 90-day lifecycle rule. |

## Special categories
- We do not process special-category data (health, biometrics, religion,
  sexual orientation, political opinion, trade-union, race).
- We do not target minors. Kids'-class booking variants record only the
  child's first name plus a parent/guardian acknowledgement.

## Cross-border transfers
- All processing is on US-based infrastructure today. EU referrals
  (~5%) are flagged at the edge; PostHog routes them through the EU endpoint.
  A future EU Neon branch + EU R2 bucket is documented and ready to enable.

## Sub-processors
See `docs/compliance/sub-processors.md` for the live list.
