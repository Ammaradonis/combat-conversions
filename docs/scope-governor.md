# Scope Governor

The scope governor is the Phase 10 control layer for CIE-30. It defines what ships, what can stretch, and what gets deferred before new work starts.

## Phase Budgets

| Phase | Max days | Must ship                                                  | Stretch                  | Kill/defer criteria                   | Status  |
| ----- | -------: | ---------------------------------------------------------- | ------------------------ | ------------------------------------- | ------- |
| 1     |        5 | Monorepo, CI, env, deploy, observability smoke             | Chaos smoke depth        | No deployable app by day 5            | Shipped |
| 2     |        7 | Drizzle schema, Payload collections, migrations, seed data | DSAR fixture map         | Table without migration or DSAR owner | Shipped |
| 3     |        6 | Design tokens, primitives, comparator/calendar stories     | Extra animation polish   | Visual system blocks app work         | Shipped |
| 4     |        8 | Combat Calendar, holds, recurring, waitlist, Stripe path   | More calendar views      | Booking constraint not provable       | Shipped |
| 5     |        8 | Combat CRM, pipeline, sequences, lead scoring              | More AI email actions    | CRM slows first response              | Shipped |
| 6     |        8 | Live iframe comparator, bridge, telemetry, annotations     | Co-browse refinements    | Any video/screenshot fallback         | Shipped |
| 7     |        7 | Portfolio, case studies, SEO matrix, benchmark pages       | More city pages          | Thin content risk                     | Shipped |
| 8     |        8 | AI audit, RAG, chatbot, revenue model, beacon              | Voice and sandbox polish | AI output cannot be evaluated         | Shipped |
| 9     |        7 | Perf, PWA, CSP, compliance, personalization hardening      | More cache tuning        | Security or privacy regression        | Shipped |
| 10    |        5 | Launch ops, observability, onboarding wizard, demo checks  | Full external automation | Launch date or lead path at risk      | Active  |

## Weekly Review

1. Review active phase budget and remaining must-ship items.
2. Check production risk: lead capture, booking, comparator, analytics, and email.
3. Promote one stretch item only if must-ship items are green.
4. Defer any item that crosses its kill criteria.
5. Update this file or `PLAN.md`; no silent scope expansion.

## CIE Criteria

| CIE                                    | MVP                                           | Stretch                               | Kill criteria                              |
| -------------------------------------- | --------------------------------------------- | ------------------------------------- | ------------------------------------------ |
| CIE-01 Performance Delta Pipeline      | Synthetic deploy delta for old/new URLs       | Lighthouse worker per snapshot deploy | More than 30 min per deploy or noisy proof |
| CIE-02 Guided Comparator Tours         | Static highlight moments on case studies      | Personalized tours by niche           | Tour reduces comparator engagement         |
| CIE-03 Similar Academy Personalization | Match submitted URL to 3 demo projects        | Embedding re-rank with audit data     | Match confidence below useful threshold    |
| CIE-04 Edge Personalization            | Approved HTMLRewriter slots only              | KV-backed experiment profiles         | Cache hit rate or privacy posture worsens  |
| CIE-05 Comparator Analytics            | Bridge telemetry event ingestion              | Aggregated behavioral dashboards      | Event volume exceeds budget without signal |
| CIE-06 Snapshot Onboarding Wizard      | `/admin/onboard-project` provisions demo pair | Full GitHub repo/API automation       | Wizard takes longer than manual path       |
| CIE-07 Conversion Replay Engine        | Aggregate overlay spots in comparator         | Time-window filters and segments      | Samples too small for reliable proof       |
| CIE-08 Revenue Lift Modeling           | Conservative model with confidence bands      | Calibration from closed-won accounts  | Output overstates ROI or lacks sources     |
| CIE-09 Versioned Timelines             | V1/V2/live comparator timeline                | Branch-specific deploy previews       | Timeline confuses the primary proof        |
| CIE-10 Lead Intelligence               | Enrichment status and summary per lead        | Multi-source enrichment queue         | Slows CRM or stores unnecessary PII        |
| CIE-11 Benchmark Index                 | Static martial arts benchmark page            | Live industry dashboard               | Benchmarks become stale or unverifiable    |
| CIE-12 Simulation Sandbox              | Temporary variant preview per audit           | Admin-reviewed AI strategy lab        | Looks like a final deliverable promise     |
| CIE-13 Saliency Overlay                | Lazy client overlay toggle                    | Model-backed saliency scoring         | Hurts comparator performance               |
| CIE-14 Dojo Pulse                      | Branded score component                       | Historical score trends               | Score lacks actionable explanation         |
| CIE-15 Belt Qualification              | Belt-style lead stage labels                  | Automated promotion explanations      | Sales team ignores labels                  |
| CIE-16 Passive Personalization         | Session-only niche memory                     | Cross-page intent profile             | Feels invasive or captures PII             |
| CIE-17 AI Session Moments              | CRM annotations from recordings               | Auto-generated call prep packets      | Consent or storage limits are unclear      |
| CIE-18 Pain-Point Voting               | Public voting widget                          | Benchmark feedback loop               | Spam/noise exceeds moderation capacity     |
| CIE-19 BYO-Site Comparator             | Temporary demo from URL capture               | AI-assisted redesign sandbox          | Quality is below sales-demo standard       |
| CIE-20 TTL Soft Holds                  | Expiring holds on booking slots               | Admin hold recovery dashboard         | Double-book risk appears                   |
| CIE-21 Homepage by Niche               | Referrer/geo niche ordering                   | Edge-side city personalization        | Search indexing or cache keys degrade      |
| CIE-22 Sites Like Yours                | Similar projects rail on audit results        | pgvector audit embedding match        | Recommendations are generic                |
| CIE-23 Intent Disclosure               | Threshold-based hints/banners                 | Progressive modal path                | Conversion drop or invasive UX             |
| CIE-24 Live Audit Beacon               | 14-day minimal telemetry script               | Longitudinal ROI report               | Prospect privacy concern outweighs value   |
| CIE-25 Proof Delta Engine              | Public proof cards from deltas                | Platform-specific proof variants      | Metrics cannot be sourced                  |
| CIE-26 Revenue Leak Calculator         | Pre-audit calculator with assumptions         | CRM handoff and saved scenarios       | Inputs produce overconfident estimates     |
| CIE-27 Snapshot Resilience             | `pnpm demo:check` and last-known-good hash    | Admin traffic-light remediation links | Fallback hides broken primary for >24h     |
| CIE-28 Intent Timeline                 | Why-hot timeline summary                      | AI-authored next action context       | Explanation is not trusted by owner        |
| CIE-29 Offer Kits                      | Hero/CTA/audit/email/CRM tag bundle           | Full experiment management UI         | Shallow tests distract from lead path      |
| CIE-30 Scope Governor                  | This doc plus DB phase budgets                | Weekly dashboard and reminders        | Budget ignored for two reviews             |

## Required Evidence

- Code or docs must name the owning CIE item.
- New external service cost must be added to `.env.example` or docs.
- Any killed or deferred item keeps its row and reason here.
- Phase 10 verification uses `pnpm demo:check --project demo` before launch.
