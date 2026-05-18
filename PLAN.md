# PLAN.md — Combat Conversions

## The Hyper-Comprehensive 10-Phase Implementation Blueprint

> **Project codename:** Combat Conversions
> **Tagline:** *Live Before/After portfolio for the only martial-arts-niche website-revamp specialist who lets you drag the divider yourself.*
> **Audience:** Solo developer, San Diego–based, targeting BJJ / MMA / Muay Thai / Krav Maga / Karate / Taekwondo / Kickboxing academies.
> **Owner:** alkhdrmamwn45@gmail.com
> **Build date target:** Phase 1 launch within 4 weeks of kickoff; full Phase 10 launch within ~12 weeks of focused solo-dev work.
> **Status:** Pre-development blueprint. This document supersedes ARCHITECTURE.txt as the canonical implementation reference.

---

## TABLE OF CONTENTS

1. [Executive Summary](#1-executive-summary)
2. [Non-Negotiable Project Constraints](#2-non-negotiable-project-constraints)
3. [The Definitive Tech Stack](#3-the-definitive-tech-stack)
4. [System Architecture & Data Flow](#4-system-architecture--data-flow)
5. [Repository & Monorepo Layout](#5-repository--monorepo-layout)
6. [Domain & DNS Strategy](#6-domain--dns-strategy)
7. [The 10-Phase Implementation Blueprint](#7-the-10-phase-implementation-blueprint)
   - [Phase 1 — Foundation, Tooling & Infrastructure Bootstrap](#phase-1--foundation-tooling--infrastructure-bootstrap)
   - [Phase 2 — Database, Drizzle Schema & Payload CMS 3 Wiring](#phase-2--database-drizzle-schema--payload-cms-3-wiring)
   - [Phase 3 — Design System, shadcn/ui v2, Tailwind 4 & Motion Foundation](#phase-3--design-system-shadcnui-v2-tailwind-4--motion-foundation)
   - [Phase 4 — The Custom Booking System (Combat Calendar)](#phase-4--the-custom-booking-system-combat-calendar)
   - [Phase 5 — The Custom CRM (Combat CRM)](#phase-5--the-custom-crm-combat-crm)
   - [Phase 6 — The Live Iframe Comparator (No Videos, No Snapshots)](#phase-6--the-live-iframe-comparator-no-videos-no-snapshots)
   - [Phase 7 — Portfolio Pages, Case Studies & Content Architecture](#phase-7--portfolio-pages-case-studies--content-architecture)
   - [Phase 8 — AI Suite, RAG, Audit Engine & Lead-Magnet Funnel](#phase-8--ai-suite-rag-audit-engine--lead-magnet-funnel)
   - [Phase 9 — Performance, SEO, Accessibility & Security Hardening](#phase-9--performance-seo-accessibility--security-hardening)
   - [Phase 10 — Launch, Observability, Continuous Iteration & Scale-Out](#phase-10--launch-observability-continuous-iteration--scale-out)
8. [Cross-Cutting Concerns](#8-cross-cutting-concerns)
9. [Cost Model](#9-cost-model)
10. [Risk Register & Mitigations](#10-risk-register--mitigations)
11. [Final North-Star Checklist](#11-final-north-star-checklist)
12. [Enhancements Index (E-01 → E-30 + CIE-01 → CIE-30)](#12-enhancements-index)

---

## 12. ENHANCEMENTS INDEX

> The named enhancements below are first-class deliverables. **E-01 → E-30** is the original infrastructure/platform spine. **CIE-01 → CIE-30** is the conversion-intelligence expansion imported from `enhancements.txt`. Each one is implemented inline in the phase(s) noted; these tables are the canonical lookup. If any enhancement is descoped or deferred, **mark it here** rather than silently dropping it elsewhere.

### 12.0 Platform enhancement spine (E-01 → E-30)

| ID | Enhancement | Cluster | Primary phase(s) | Anchor |
|---|---|---|---|---|
| E-01 | Bridge-protocol **contract testing** (Pact-style) for the iframe `cc:scroll` postMessage schema | A — Testing/QA | Phase 6 + §8.8 | [§6.11](#611-bridge-protocol-contract-testing-e-01) |
| E-02 | **Mutation testing** (Stryker) on `booking-core` and `crm-core/scoring.ts` | A — Testing/QA | §8.8 (drives Phase 4 & 5) | [§8.8](#88-testing-strategy-pyramid-e-02-e-03-e-04) |
| E-03 | **Concurrency / load testing** (k6) of bookings exclusion-constraint, SSE fanout, audit queue | A — Testing/QA | §8.8 (drives Phase 4 & 8) | [§8.8](#88-testing-strategy-pyramid-e-02-e-03-e-04) |
| E-04 | **Chaos / resilience testing** harness — SSE reconnect, queue retries, AI provider failover | A — Testing/QA | Phase 1 + §8.8 | [§1.11](#111-chaos--resilience-testing-harness-e-04) |
| E-05 | **AI prompt evaluation framework** with golden datasets, regression gates, drift dashboards | A — Testing/QA | Phase 8 | [§8.10](#810-ai-prompt-evaluation-framework-e-05) |
| E-06 | **Read replicas + table partitioning** (`activities`, `booking_events`, `audit_requests`) | B — DB Performance | Phase 2 | [§2.8](#28-read-replicas--table-partitioning-e-06) |
| E-07 | **Connection pooling** strategy (Neon PgBouncer, edge cold-start mitigation) | B — DB Performance | Phase 2 | [§2.9](#29-connection-pooling-strategy-e-07) |
| E-08 | **Migration safety protocol** (shadow DB, squawk linter, lock-timeout, forward-only with reversible plan) | B — DB Performance | Phase 2 | [§2.10](#210-migration-safety-protocol-e-08) |
| E-09 | **Query performance budget** in CI with `EXPLAIN ANALYZE` for hot queries | B — DB Performance | Phase 2 + Phase 9 | [§2.11](#211-query-performance-budget-in-ci-e-09) |
| E-10 | **Group bookings, recurring bookings, waitlists** | C — Calendar Deep | Phase 4 | [§4.8](#48-group-bookings-recurring-bookings-waitlists-e-10) |
| E-11 | **Multi-month / week / agenda views** for Combat Calendar | C — Calendar Deep | Phase 4 | [§4.9](#49-multi-month--week--agenda-views-e-11) |
| E-12 | **Stripe payments** for paid bookings (audits, deposits, retainers) | C — Calendar Deep | Phase 4 | [§4.10](#410-stripe-payments-integration-e-12) |
| E-13 | **Annotation overlay system** — draggable callouts on either iframe, persisted per project | D — Comparator Power | Phase 6 | [§6.8](#68-annotation-overlay-system-e-13) |
| E-14 | **Comparator session recording / playback** via `rrweb` for sales replay | D — Comparator Power | Phase 6 | [§6.9](#69-comparator-session-recording--playback-rrweb-e-14) |
| E-15 | **Shared-cursor co-browse mode** for live guided demos | D — Comparator Power | Phase 6 | [§6.10](#610-shared-cursor-co-browse-mode-e-15) |
| E-16 | **Voice I/O** for the chatbot (Web Speech API in, ElevenLabs / Cartesia out) | E — AI Power | Phase 8 | [§8.7](#87-voice-io-for-the-chatbot-e-16) |
| E-17 | **Cross-device conversation persistence** with lead-identifier sync | E — AI Power | Phase 8 | [§8.8](#88-cross-device-conversation-persistence-e-17) |
| E-18 | **Multi-language AI** (Spanish-first for SoCal, Portuguese for BJJ heartland) | E — AI Power | Phase 8 + i18n cross-cut | [§8.9](#89-multi-language-ai-e-18) |
| E-19 | **Visual email-sequence builder** (drag-and-drop trigger / condition / action) | F — CRM Intelligence | Phase 5 | [§5.10](#510-visual-email-sequence-builder-e-19) |
| E-20 | **AI next-best-action** suggestions per lead | F — CRM Intelligence | Phase 5 | [§5.11](#511-ai-next-best-action-engine-e-20) |
| E-21 | **AI email-thread summarization** (Claude Haiku) | F — CRM Intelligence | Phase 5 | [§5.12](#512-ai-email-thread-summarization-e-21) |
| E-22 | **PWA install + offline mode + push notifications** for booking reminders | G — Edge / Perf | Phase 9 | [§9.10](#910-pwa-offline-mode-push-notifications-e-22) |
| E-23 | **Edge caching matrix** (per-route TTL, surrogate keys, stale-while-revalidate) | G — Edge / Perf | Phase 9 | [§9.11](#911-edge-caching-strategy-matrix-e-23) |
| E-24 | **Service Worker with Workbox** for instant nav + asset versioning | G — Edge / Perf | Phase 9 | [§9.12](#912-service-worker-with-workbox-e-24) |
| E-25 | **Programmatic SEO matrix** — niche × city pages | H — SEO / Content | Phase 7 | [§7.10](#710-programmatic-seo-matrix-niche--city-e-25) |
| E-26 | **Embedding-driven internal linking** suggestions during authoring | H — SEO / Content | Phase 7 | [§7.11](#711-embedding-driven-internal-linking-e-26) |
| E-27 | **AI-generated OG image variants per platform** (Twitter, LinkedIn, FB, Slack, Discord) | H — SEO / Content | Phase 7 | [§7.12](#712-per-platform-og-image-variants-e-27) |
| E-28 | **CSP nonce-based** hardening (no `unsafe-inline`); per-request nonces via middleware | I — Security / Compliance | Phase 9 | [§9.13](#913-csp-nonce-based-hardening-e-28) |
| E-29 | **Supply-chain hardening** (Socket.dev, Snyk, signed lockfile, SBOM, Sigstore attestations) | I — Security / Compliance | Phase 1 + Phase 9 | [§9.14](#914-supply-chain-hardening-e-29) |
| E-30 | **GDPR / CCPA / COPPA compliance** + DSAR self-service portal + age-gating for kids' classes | I — Security / Compliance | Phase 9 | [§9.15](#915-gdpr--ccpa--coppa-compliance--dsar-portal-e-30) |

### 12.0b Conversion-intelligence expansion spine (CIE-01 → CIE-30)

These are the 30 enhancements from `enhancements.txt`, normalized into one non-duplicative implementation layer. "CIE" = **Conversion Intelligence Enhancement**.

| ID | Enhancement | Cluster | Primary phase(s) | Anchor |
|---|---|---|---|---|
| CIE-01 | **Automated Performance Delta Pipeline** on every snapshot deploy | Proof / Metrics | Phase 6 + Phase 10 | [§6.12](#612-conversion-intelligence-comparator-layer-cie-01-cie-05-cie-07-cie-13-cie-25-cie-27) |
| CIE-02 | **Guided Comparator Tours / Highlight Moments** | Comparator Storytelling | Phase 7 | [§7.13](#713-guided-tours-similar-academies-and-offer-experimentation-cie-02-cie-03-cie-21-cie-22-cie-29) |
| CIE-03 | **URL-based Similar Academy Personalization** after URL submit | Personalization | Phase 7 + Phase 8 | [§7.13](#713-guided-tours-similar-academies-and-offer-experimentation-cie-02-cie-03-cie-21-cie-22-cie-29) |
| CIE-04 | **Edge-side Personalization via Cloudflare Workers** | Edge Personalization | Phase 9 | [§9.16](#916-edge-and-session-personalization-cie-04-cie-16-cie-21-cie-23) |
| CIE-05 | **Behavioral Comparator Analytics via enhanced `sync-bridge.js`** | Behavioral Data | Phase 6 + Phase 10 | [§6.12](#612-conversion-intelligence-comparator-layer-cie-01-cie-05-cie-07-cie-13-cie-25-cie-27) |
| CIE-06 | **Payload Admin Onboarding Wizard for Snapshots** | Operations | Phase 10 + ongoing | [§10.9](#109-snapshot-operations-and-scope-governor-cie-06-cie-27-cie-30) |
| CIE-07 | **Conversion Replay Engine** aggregated overlays on the live comparator | Behavioral Proof | Phase 6 + Phase 10 | [§6.12](#612-conversion-intelligence-comparator-layer-cie-01-cie-05-cie-07-cie-13-cie-25-cie-27) |
| CIE-08 | **Predicted Revenue Lift Modeling** | Revenue Intelligence | Phase 8 | [§8.11](#811-revenue-byo-site-sandbox-and-beacon-engines-cie-08-cie-12-cie-19-cie-24-cie-26) |
| CIE-09 | **Versioned Comparator Timelines** (`V1 → V2 → V3 → Live`) | Comparator Evolution | Phase 6 + Phase 7 | [§6.13](#613-versioned-comparator-timelines-cie-09) |
| CIE-10 | **Autonomous Lead Intelligence Layer** | CRM Intelligence | Phase 5 + Phase 8 | [§5.13](#513-conversion-intelligence-crm-layer-cie-10-cie-15-cie-17-cie-23-cie-28) |
| CIE-11 | **Martial Arts Benchmark Index** | Benchmark Authority | Phase 7 + Phase 10 | [§7.14](#714-benchmark-index-dojo-pulse-and-pain-point-loop-cie-11-cie-14-cie-18) |
| CIE-12 | **Client Simulation Sandbox** for temporary AI-assisted variants | Sales Laboratory | Phase 8 | [§8.11](#811-revenue-byo-site-sandbox-and-beacon-engines-cie-08-cie-12-cie-19-cie-24-cie-26) |
| CIE-13 | **Ghost Dojo AI Saliency Overlay** | Visual Hierarchy Proof | Phase 6 | [§6.12](#612-conversion-intelligence-comparator-layer-cie-01-cie-05-cie-07-cie-13-cie-25-cie-27) |
| CIE-14 | **Dojo Pulse Website Health Score** | Branded Scoring | Phase 7 + Phase 8 | [§7.14](#714-benchmark-index-dojo-pulse-and-pain-point-loop-cie-11-cie-14-cie-18) |
| CIE-15 | **Belt System Lead Qualification** | CRM Adoption | Phase 5 | [§5.13](#513-conversion-intelligence-crm-layer-cie-10-cie-15-cie-17-cie-23-cie-28) |
| CIE-16 | **Sensei's Shadow Passive Personalization** | Session Personalization | Phase 9 | [§9.16](#916-edge-and-session-personalization-cie-04-cie-16-cie-21-cie-23) |
| CIE-17 | **Kata Replay AI-Annotated Session Recordings** | Sales Enablement | Phase 5 + Phase 6 | [§5.13](#513-conversion-intelligence-crm-layer-cie-10-cie-15-cie-17-cie-23-cie-28) |
| CIE-18 | **Makiwara Board Pain-Point Voting Widget** | Market Research | Phase 7 | [§7.14](#714-benchmark-index-dojo-pulse-and-pain-point-loop-cie-11-cie-14-cie-18) |
| CIE-19 | **BYO-Site Comparator** turning audits into live temporary demos | Audit → Demo | Phase 8 | [§8.11](#811-revenue-byo-site-sandbox-and-beacon-engines-cie-08-cie-12-cie-19-cie-24-cie-26) |
| CIE-20 | **TTL Soft-Holds on the Booking Exclusion Constraint** | Booking UX | Phase 4 | [§4.11](#411-ttl-soft-holds-on-booking-slots-cie-20) |
| CIE-21 | **Edge-Personalized Homepage by Niche** via referrer + geo | Homepage Conversion | Phase 7 + Phase 9 | [§7.13](#713-guided-tours-similar-academies-and-offer-experimentation-cie-02-cie-03-cie-21-cie-22-cie-29) |
| CIE-22 | **Sites Like Yours** via pgvector on audit results | Specific Social Proof | Phase 7 + Phase 8 | [§7.13](#713-guided-tours-similar-academies-and-offer-experimentation-cie-02-cie-03-cie-21-cie-22-cie-29) |
| CIE-23 | **Intent-Score-Driven Progressive Disclosure** | Anonymous Intent UX | Phase 5 + Phase 9 | [§9.16](#916-edge-and-session-personalization-cie-04-cie-16-cie-21-cie-23) |
| CIE-24 | **Live Audit Beacon** 14-day longitudinal real-visitor audit | Audit Depth | Phase 8 | [§8.11](#811-revenue-byo-site-sandbox-and-beacon-engines-cie-08-cie-12-cie-19-cie-24-cie-26) |
| CIE-25 | **Proof Delta Engine** display layer for before/after deltas | Proof / Metrics | Phase 6 + Phase 7 | [§6.12](#612-conversion-intelligence-comparator-layer-cie-01-cie-05-cie-07-cie-13-cie-25-cie-27) |
| CIE-26 | **Academy Revenue Leak Calculator** before the audit form | Revenue Pre-Qualification | Phase 8 | [§8.11](#811-revenue-byo-site-sandbox-and-beacon-engines-cie-08-cie-12-cie-19-cie-24-cie-26) |
| CIE-27 | **Snapshot Resilience Layer** for live iframe demos | Reliability | Phase 6 + Phase 10 | [§10.9](#109-snapshot-operations-and-scope-governor-cie-06-cie-27-cie-30) |
| CIE-28 | **Intent Timeline Scoring** with "why hot" explanation | CRM Intelligence | Phase 5 | [§5.13](#513-conversion-intelligence-crm-layer-cie-10-cie-15-cie-17-cie-23-cie-28) |
| CIE-29 | **Offer Experiment Kits** instead of shallow CTA-only tests | Experimentation | Phase 7 + Phase 10 | [§7.13](#713-guided-tours-similar-academies-and-offer-experimentation-cie-02-cie-03-cie-21-cie-22-cie-29) |
| CIE-30 | **Solo-Dev Scope Governor** with budgets and kill criteria | Execution Control | All phases | [§8.7](#87-solo-dev-scope-governor-cie-30) |

### 12.1 Overlap analysis (so we don't double-build)

- **E-02, E-03, E-04, E-05** all sit in the testing umbrella but target different layers (logic correctness, system load, fault tolerance, prompt quality). They are **not** redundant — each owns its own CI job, dataset, and dashboard. §8.8 is the index.
- **E-06, E-07, E-08, E-09** all touch DB performance but at different lifecycle moments — schema design, runtime traffic, schema change, query authoring. They share the same Postgres but never the same code path.
- **E-10, E-11** both extend the booking surface but along orthogonal axes (data model vs. UI projection). E-12 is a third axis (monetization).
- **E-13, E-14, E-15** layer on top of the comparator without changing its core protocol. Any one can ship without the others.
- **E-16, E-17, E-18** all extend the chatbot but along input-modality / persistence / locale axes — independent feature flags.
- **E-19, E-20, E-21** all live inside the CRM admin and are sequenced in this order (you can't generate next-best-action suggestions for empty lead history; you can't summarize threads that don't exist yet).
- **E-22, E-23, E-24** all live on the same Service Worker but have different responsibilities (UX install / cache TTLs / runtime navigation).
- **E-25, E-26, E-27** all serve SEO but operate at different production stages (page generation, authoring assistance, social distribution).
- **E-28, E-29, E-30** all live under "security & compliance" but at different layers (transport, supply chain, regulation).
- **CIE-01 and CIE-25** are the same proof family but split cleanly: CIE-01 is the automated measurement pipeline; CIE-25 is the public/product display layer that turns those measurements into sales proof.
- **CIE-03 and CIE-22** both say "show a similar academy," but CIE-03 is immediate personalization after any URL capture, while CIE-22 is the audit-results rail backed by a persisted audit embedding.
- **CIE-04, CIE-16, CIE-21, and CIE-23** are personalization layers at different points: edge request signals, anonymous session behavior, homepage-only niche sorting, and intent-threshold UX escalation.
- **CIE-05, CIE-07, CIE-17, E-14** are behavioral-data layers but do not duplicate: CIE-05 captures raw comparator telemetry, CIE-07 renders aggregate overlays, E-14 records replayable sessions, and CIE-17 uses AI to extract sales-relevant moments into CRM activities.
- **CIE-08 and CIE-26** share revenue math but at different funnel moments: CIE-26 is the lightweight pre-audit calculator; CIE-08 is the persisted probabilistic model used in audits, case studies, booking, and CRM.
- **CIE-11 and CIE-14** share benchmark inputs but differ in output: CIE-11 is the industry index/dashboard; CIE-14 is the per-academy branded health score.
- **CIE-10, E-20, and CIE-28** form one CRM intelligence chain: CIE-10 enriches leads, CIE-28 explains the time-ordered score, and E-20 recommends the next action.
- **CIE-06 and CIE-27** both serve snapshot reliability but at different lifecycle points: CIE-06 provisions correctly; CIE-27 proves demo-readiness before sales calls.
- **CIE-19 and CIE-24** are both audit upgrades but differ in evidence source: CIE-19 creates an immediate live HTML BYO comparator; CIE-24 collects 14 days of real-user telemetry before producing the ROI report.
- **CIE-30** constrains all other enhancements: every CIE item must declare an MVP slice, a stretch slice, and kill criteria before implementation begins.

### 12.2 Net new tools introduced by enhancements

| Tool | Used by | Cost (free → paid) |
|---|---|---|
| **Stripe** (Payments + Stripe Tax + Stripe Checkout) | E-12 | 2.9% + $0.30 / charge |
| **Stryker Mutator** | E-02 | $0 (OSS) |
| **Grafana k6** (OSS, Cloud optional) | E-03 | $0 → $25/mo |
| **rrweb** + `rrweb-player` | E-14 | $0 (OSS) |
| **PartyKit** *or* Cloudflare Durable Objects | E-15 (shared cursor) | $0 → usage-based |
| **ElevenLabs** *or* **Cartesia** TTS | E-16 | $5–22/mo |
| **Workbox** (Google PWA toolkit) | E-22, E-24 | $0 (OSS) |
| **Web Push** API + VAPID keys | E-22 | $0 |
| **Socket.dev** (supply-chain advisor) | E-29 | $0 → $19/mo |
| **Snyk** (vuln scan) | E-29 | $0 |
| **Sigstore** (cosign) for artifact signing | E-29 | $0 |
| **Squawk** (Postgres migration linter) | E-08 | $0 (OSS) |
| **promptfoo** (AI eval CLI) | E-05 | $0 (OSS) |
| **TensorFlow.js** (client-side saliency) | CIE-13 | $0 (OSS) |
| **Cloudflare HTMLRewriter / Workers KV** | CIE-04, CIE-16, CIE-21 | $0 → usage-based |
| **PostHog session recordings API** | CIE-17 | included in PostHog free tier within launch volume |
| **Cloudflare Workers beacon endpoint** | CIE-24 | $0 → usage-based |
| **Wrangler API automation** | CIE-06, CIE-27 | $0 |

All tool additions are reflected in §3 (Tech Stack), §9 (Cost Model), §10 (Risk Register), and §11 (Final Checklist).

---

## 1. EXECUTIVE SUMMARY

Combat Conversions is a single, vertically-integrated, monorepo-driven, edge-rendered, AI-augmented web product whose **sole purpose is to convert martial arts academy owners into paying revamp clients**. Every architectural choice is in service of three differentiators that no competitor in the niche owns:

1. **Live, draggable, scroll-synchronized iframe comparators** between the *real, live, deployed* old client site and the *real, live, deployed* new client site. **No video walkthroughs. No static screenshot snapshots. No animated GIFs. Only live HTML/CSS/JS running in two iframes.** When a prospect drags the divider, they are physically interacting with two real websites at once.
2. **A bespoke booking system (Combat Calendar)** owned end-to-end — visual fidelity matches the reference design (circular light-blue date cells, IANA timezone selector, single-page month view) and concurrency is enforced at the Postgres layer with `tstzrange` exclusion constraints. Zero dependence on Cal.com, Calendly, SavvyCal, Google Calendar, or any third-party booking SaaS.
3. **A custom-built CRM (Combat CRM)** living inside the Payload 3 admin — leads, contacts, deals, pipelines, activity timelines, lead-scoring, email automations, and SMS reach — replacing HubSpot entirely so we own every byte of customer data and pay $0 in per-seat fees forever.

The platform is a **Turborepo + pnpm workspaces** monorepo of one Next.js 16 app (the public portfolio + Payload 3 admin), one Node service (the Lighthouse/Playwright audit worker), shared packages (`ui`, `db`, `ai`, `config`, `booking-core`), and ~50 child snapshot deployments (one per old site, one per new site) hosted free-tier on Cloudflare Pages. Authentication is **Payload's built-in email/password + TOTP 2FA** with Cloudflare Turnstile gating and Upstash Ratelimit brute-force protection. Data lives in **Neon Postgres** with **pgvector** for semantic search, accessed exclusively via **Drizzle ORM** (the same adapter Payload 3 uses for its collections — single source of truth, single migration history). Storage is **Cloudflare R2** with **Cloudflare Images** transforms. AI is **Anthropic Claude Sonnet 4.6 + Haiku 4.5** routed through the **Vercel AI SDK 6** AI Gateway with budget guardrails. Real-time updates ride **Server-Sent Events** with Redis Pub/Sub fanout. Background work is **Upstash QStash** + **BullMQ** workers on Fly.io. Observability is **PostHog** + **Sentry** + **Better Stack** + **Cloudflare Web Analytics**. Hosting is **Cloudflare Pages** for the main site (with `@cloudflare/next-on-pages` adapter and Workers runtime where required) and **Fly.io** for any Node-only long-running processes. CI/CD is **GitHub Actions** with **GitHub webhooks** wired to auto-deploy snapshot updates and to trigger Payload `revalidateTag` cache invalidation.

This document is the canonical 10-phase blueprint plus two enhancement spines indexed in §12. The original **platform spine (E-01 → E-30)** upgrades Combat Conversions from a portfolio site into a defensible product surface: live iframe comparators with **annotation overlays (E-13), rrweb session replay (E-14), and shared-cursor co-browse (E-15)**; a **payment-aware (E-12), group/recurring/waitlist-capable (E-10), multi-view (E-11)** Combat Calendar; a **visual-sequence-builder (E-19), AI-next-best-action (E-20), thread-summarized (E-21)** Combat CRM; a **voice-I/O (E-16), cross-device-persistent (E-17), trilingual (E-18)** chatbot evaluated by a **regression-gated prompt-eval framework (E-05)**; a **PWA with offline + push (E-22, E-24)** governed by an explicit **edge-cache matrix (E-23)**; **programmatic niche × city SEO pages (E-25)** with **embedding-driven internal linking (E-26)** and **per-platform OG variants (E-27)**; and a hardened security/compliance posture covering **CSP nonces (E-28), SLSA L3 supply chain (E-29), and full GDPR/CCPA/COPPA + DSAR (E-30)**. The DB layer is upgraded with **read replicas + partitioning (E-06), connection pooling (E-07), migration safety (E-08), and a query-performance budget in CI (E-09)**. The testing pyramid is upgraded with **mutation testing (E-02), k6 load testing (E-03), a chaos harness (E-04), and bridge-protocol contract testing (E-01)**.

The new **conversion-intelligence spine (CIE-01 → CIE-30)** from `enhancements.txt` is now implemented as a second layer on top of those platform foundations. It turns the comparator into a behavioral proof engine (**performance deltas, Proof Delta, Conversion Replay, Ghost Dojo saliency, telemetry, version timelines, snapshot resilience**), turns the audit into an interactive sales laboratory (**BYO-Site comparator, revenue-leak calculator, predicted revenue lift, Live Audit Beacon, client simulation sandbox**), turns the CRM into an active intelligence system (**autonomous enrichment, belt progression, intent timeline explanations, AI-annotated session moments**), turns the public site into a personalized conversion surface (**edge niche variants, Sensei's Shadow, similar-academy rails, offer experiment kits**), and turns execution itself into a controlled solo-dev program via explicit MVP budgets and kill criteria. Every phase is written so a competent solo developer using Claude Code can pick it up, ship the listed deliverables in order, and reach a production-quality launch without re-deriving any architectural decision.

---

## 2. NON-NEGOTIABLE PROJECT CONSTRAINTS

These are the hard rails. Any future contributor — human or AI — must respect them without exception.

| # | Constraint | Why it exists |
|---|---|---|
| C-1 | **No videos** anywhere in the portfolio comparator UX. Live `<iframe>` only. | A live site is more persuasive than any video; videos lie about responsiveness, real network behavior, and interactive details. |
| C-2 | **No static screenshot "snapshots" as a substitute for the live iframe.** Hero posters, OG images, and admin thumbnails may be screenshots. The actual side-by-side comparator must always serve real, running HTML. | Same reason as C-1 — the differentiator is *the live experience*, not a still. |
| C-3 | **No third-party booking systems.** Cal.com, Calendly, SavvyCal, YouCanBook.me, Setmore, Acuity, Doodle, Microsoft Bookings, Zoho Bookings — all banned. Combat Conversions ships its own booking UI matching the reference design (circular blue date cells, IANA tz selector). | Full data ownership, no per-seat fees, exact visual fidelity to brand, ability to extend with niche-specific flows (intro-offer trial slots, kids-class scheduling, belt-test sign-ups). |
| C-4 | **No third-party CRM.** HubSpot, Pipedrive, Salesforce, Close, Folk, Attio, Copper, Zoho — all banned. Combat Conversions ships its own CRM as Payload collections + custom admin views. | Same as C-3: ownership, cost, and tight integration with the booking + audit + chatbot funnels. |
| C-5 | **Authentication is Payload's built-in auth.** No Clerk, no NextAuth, no Lucia, no Auth.js, no Supabase Auth, no Firebase. | Payload already ships role-based auth, 2FA via TOTP, password reset, refresh tokens, JWT. Adding another auth provider creates double-source-of-truth bugs and cost. |
| C-6 | **Cloudflare Pages is the production hosting target** for the main app and all 50 snapshot deployments. | Unlimited free projects, unlimited bandwidth, free DDoS protection, R2 zero-egress, Turnstile, Workers, Web Analytics — vertically integrates with the rest of the Cloudflare stack. |
| C-7 | **Neon Postgres + Drizzle ORM** is the only data layer. No Prisma. No raw `pg` clients in app code. No MongoDB, MySQL, SQLite, DynamoDB. | Drizzle is edge-runtime-compatible, Payload 3 ships a Drizzle Postgres adapter, pgvector is built into Neon, branchable previews. |
| C-8 | **Payload CMS 3** is the only CMS, and it lives inside the same Next.js app under `/app/(payload)`. | Local API access from RSC, single auth, single deployment, single migration history. |
| C-9 | **GitHub webhooks** are the canonical mechanism for triggering snapshot redeploys and main-app revalidation. | One pipeline; no manual cache busting; no admin-clicks-deploy buttons. |
| C-10 | **Tailwind CSS 4 + shadcn/ui v2** is the design system. No Material UI, Chakra, Mantine, Ant. | Owned components (copy-paste, no npm), Oxide-engine speed, Tailwind 4 CSS-first config. |
| C-11 | **shadcn-derived components are forked into `packages/ui` and never re-pulled blindly.** Once forked we own them. | Avoids drift, avoids upstream-breaks, makes the design system durable. |
| C-12 | **All times stored in UTC (`TIMESTAMPTZ`).** Time zones stored as IANA strings (`Europe/Berlin`, `America/Los_Angeles`). | Standard practice; the calendar reference image already shows Central European Time / IANA. |
| C-13 | **All AI responses are gated by guardrails** (input filter, output filter, hard token caps, pricing-claim blocker). | Keep the chatbot from making promises that bind the business. |
| C-14 | **No ephemeral analytics in third-party SaaS that isn't easily exportable.** PostHog (self-host fallback path always available), Sentry, and Cloudflare Web Analytics are the only allowed observability vendors. | Preserves the option to self-host PostHog if billing diverges. |
| C-15 | **All inbound user input is validated with Zod at every system boundary** (route handler, server action, Payload hook, queue job, AI tool call). | Type safety + runtime safety; eliminates an entire class of injection bugs. |

---

## 3. THE DEFINITIVE TECH STACK

This is the complete, opinionated, every-byte-accounted-for stack. Versions reflect known-stable releases as of May 2026.

### 3.1 Languages & Runtime

| Layer | Choice | Version |
|---|---|---|
| Primary language | TypeScript (strict mode) | 5.6+ |
| Server runtime | Node.js 22 LTS (audit worker), Cloudflare Workers V8 isolates (edge handlers) | Node 22.x / Workers 2026 runtime |
| Package manager | pnpm with workspaces | 9.x |
| Monorepo orchestrator | Turborepo | 2.x |
| Build tools | Turbopack (Next.js 16 default), tsup (libraries), Wrangler (Workers) | latest |

### 3.2 Frontend

| Concern | Tool | Notes |
|---|---|---|
| Framework | **Next.js 16 (App Router)** | RSC, PPR, Cache Components (`use cache`), Server Actions, Turbopack default. |
| UI library | **React 19** with React Compiler | Stable in 16; no manual `useMemo` / `useCallback`. |
| Styling | **Tailwind CSS 4** (Oxide engine) | CSS-first `@theme`, container queries, 5× faster than v3. |
| Component primitives | **shadcn/ui v2** (forked into `packages/ui`) | Owned, Radix-backed. |
| Accessible primitives | **Radix UI** (via shadcn) | Dialog, Dropdown, Tabs, Tooltip, Toast. |
| Motion components | **Aceternity UI** + **Magic UI** | 3D card, sparkles, animated beams, hero patterns. |
| Admin charts | **Tremor** | Dashboard charts inside the Combat CRM. |
| Animation engine | **Motion (formerly Framer Motion)** + **GSAP 3** + **ScrollTrigger** | Motion for component-level; GSAP for scroll choreography. |
| Smooth scroll | **Lenis** | Synced with GSAP ScrollTrigger. |
| 3D / WebGL | **React Three Fiber** + **Drei** + **Postprocessing** | Hero scene, dojo scene, post-process bloom. |
| Lottie | **lottie-react** | CMS-driven micro-interactions. |
| Shaders | Raw GLSL via R3F `shaderMaterial` | Background fluid-glass shader. |
| Icons | **Lucide React** | Tree-shaken, brand-coherent. |
| Forms | **React Hook Form** + **Zod** + **@hookform/resolvers/zod** | Shared client/server schemas. |
| Command palette | **cmdk** | Cmd+K AI search palette. |
| Toasts | **sonner** | Native-feel notifications. |
| Drawers | **vaul** | Mobile bottom drawers. |
| Date primitives | **date-fns 3** + **date-fns-tz** + **Temporal API** polyfill | DST-safe time math. |
| i18n | **next-intl** | Locale-aware date/time, future multi-language. |
| Schema typing | **schema-dts** | Type-safe schema.org JSON-LD. |
| Markdown / MDX | **next-mdx-remote-client** + **rehype-pretty-code** + **shiki** | Case study long-form. |
| Drag/drop | **@dnd-kit/core** + **@dnd-kit/sortable** | CRM pipeline columns, project ordering. |
| State (minimal) | **Zustand** + **immer** | Comparator UI state, command palette state. |
| Data fetching (client) | **TanStack Query** | For client-side admin tables that need real-time refetch. |
| Image | `next/image` with **Cloudflare Images loader** | AVIF/WebP, responsive `srcset`. |
| Client-side saliency | **TensorFlow.js** (lazy-loaded) | CIE-13 Ghost Dojo saliency overlay; only loads when the comparator overlay is toggled. |
| Offer / intent UI state | **Zustand** + PostHog session properties | CIE-16 / CIE-23 progressive disclosure thresholds without server round-trips. |

### 3.3 Backend & API

| Concern | Tool | Notes |
|---|---|---|
| API style | **Next.js Server Actions + Route Handlers** | No tRPC, no separate Express/Nest. |
| CMS | **Payload CMS 3** (Next.js native) | Lives at `/app/(payload)`, Local API for RSC reads. |
| Auth | **Payload Built-in Auth** + **TOTP 2FA plugin** + **Cloudflare Turnstile** + **Upstash Ratelimit** | Roles: `admin`, `editor`, `lead-viewer`. |
| ORM | **Drizzle ORM** + **drizzle-kit** + **drizzle-zod** | Schema in `packages/db`, shared with Payload. |
| Database | **Neon Postgres** (Launch tier in prod) | pgvector, branchable, serverless. |
| Real-time | **Server-Sent Events (SSE)** + **Redis Pub/Sub** (Upstash) | For booking calendar live updates and CRM activity feed. |
| Background queue | **Upstash QStash** (HTTP-triggered) + **BullMQ** workers (on Fly.io for heavy jobs) | Email, SMS, audit jobs, scheduled reminders. |
| Cron | **Cloudflare Cron Triggers** + **Payload's scheduled tasks** | Daily Lighthouse rescans, reminder dispatches. |
| Storage | **Cloudflare R2** via `@payloadcms/storage-s3` | Zero egress; S3-compatible. |
| Image transforms | **Cloudflare Images** | URL-based AVIF/WebP/responsive. |
| Email | **Resend** + **react-email** | Transactional + templated. |
| SMS | **Self-hosted Gammu/Kannel SMS gateway** OR **a Cloudflare Worker calling a SIP/SMS provider directly** (no Twilio) | Flexible: starts with Resend-only, adds SMS layer in Phase 5. |
| AI provider | **Anthropic Claude Sonnet 4.6 + Haiku 4.5** | Sonnet for deep audits, Haiku for routing. |
| AI gateway | **Vercel AI Gateway** (via AI SDK 6) | Cost tracking, fallback to GPT-4o-mini. |
| Embeddings | **OpenAI `text-embedding-3-small`** (1536 dim) | 62× cheaper than ada-002. |
| Vector store | **pgvector** in Neon | `<=>` cosine similarity. |
| Validation | **Zod** at every boundary | Shared with Drizzle via `drizzle-zod`. |
| Rate limit | **Upstash Ratelimit** sliding-window | Per-IP and per-route. |
| Anti-bot | **Cloudflare Turnstile** + honeypot fields | All public forms. |
| Webhooks | **GitHub webhooks** → `/api/webhooks/github` (signature verified) | Auto-deploy snapshots, revalidate caches. |
| Audit worker runtime | **Fly.io** (1× shared-cpu-1x, auto-stop) | Playwright + Chromium + Lighthouse CI. |

### 3.4 The Custom Booking System (Combat Calendar)

| Concern | Tool | Notes |
|---|---|---|
| Calendar UI | Custom React component matching the reference (circular date buttons, light-blue background, time-zone selector) | Built on `packages/ui`. Lives in `packages/booking-core` for headless reuse. |
| Slot generator | Custom headless TS engine in `packages/booking-core` | Pure functions; takes rules + bookings + tz, returns slot[]. |
| Rules engine | Drizzle-typed `availability_rules`, `availability_overrides`, `event_types` | Recurring rules with RRule semantics; one-off overrides. |
| Concurrency | Postgres `EXCLUDE USING gist` on `tstzrange(start_ts, end_ts)` | Hard guarantee no double-bookings. |
| Real-time update | SSE `/api/bookings/stream?providerId=…` | Pushes `availabilityChanged` to all open clients. |
| Public booking link | HMAC-signed JWT token in URL: `/book/[provider]/[event]?t=…` | Short TTL; single-use for cancel/reschedule. |
| Time zone handling | IANA strings, `Temporal.ZonedDateTime` polyfill, DST-safe slot generation | Reference image shows "Central European Time (10:54)" — we honor it. |
| Email confirmation | Resend + react-email with .ics attachment | Add-to-calendar (Google/Apple/Outlook) deep links. |
| Reminders | BullMQ delayed jobs (24h, 1h before) | Idempotent via `notifications` table unique key. |
| Cancel/reschedule | Public token endpoints, single-use; audit trail in `booking_events` | Same UX as Cal.com but owned. |

### 3.5 The Custom CRM (Combat CRM)

| Concern | Tool | Notes |
|---|---|---|
| Storage | Payload collections (`leads`, `contacts`, `deals`, `pipelines`, `pipeline_stages`, `activities`, `tasks`, `notes`, `email_threads`, `sms_threads`) | Drizzle-Postgres backed via Payload's adapter. |
| UI | Custom Payload admin views (React, mounted via Payload's `admin.components` config) | Tremor charts for the dashboard tab. |
| Drag & drop | `@dnd-kit/core` for moving deals across pipeline stages | Optimistic update, server-action persistence. |
| Activity feed | SSE-driven timeline (lead opened email, viewed audit, dragged comparator, booked call) | Powered by PostHog event capture mirrored to `activities`. |
| Lead scoring | Pure-TS scoring function in `packages/crm-core/scoring.ts` | Re-runs on every event; threshold ≥60 = "hot"; CIE-15 maps numeric score to belt stage. |
| Lead intelligence | Claude Haiku/Sonnet + audit-worker scans | CIE-10 autonomous enrichment, tech fingerprints, proposal scaffold, urgency/budget range. |
| Intent explanation | Timeline reducer in `packages/crm-core/intent.ts` | CIE-28 turns raw activity order into a "why hot" explanation. |
| Email outreach | Resend send + threading + open/click tracking via custom pixel + UTM links | All threading lives in `email_threads`. |
| SMS outreach | Optional Gammu/Kannel gateway in Phase 5; Worker bridge endpoint | All threading in `sms_threads`. |
| Reporting | Tremor dashboards: leads by source, pipeline velocity, CAC by channel | Read directly from Postgres. |

### 3.6 Iframe Comparator (Live, Always)

| Concern | Tool | Notes |
|---|---|---|
| Snapshot hosting | **Cloudflare Pages**, one project per old site, one per new site | Wildcard subdomain pattern. |
| Custom domains | `old-{slug}.combatconversions.online` and `new-{slug}.combatconversions.online` | DNS via Cloudflare. |
| CSP | `_headers` file in each Pages project: `Content-Security-Policy: frame-ancestors https://combatconversions.online https://www.combatconversions.online` | Iframable only by us. |
| Sandbox | `<iframe sandbox="allow-scripts allow-same-origin allow-forms" referrerpolicy="no-referrer" loading="lazy">` | No top-nav escape. |
| Scroll-sync bridge | Small generated `/sync-bridge.js` injected into each snapshot pre-build | Base postMessage scroll sync normalized by % of scroll height; optional telemetry module added by CIE-05. |
| Behavioral bridge | Extended `/sync-bridge.js` telemetry channel | CIE-05 captures drag path, section dwell, CTA hover, scroll velocity, and iframe viewport signals. |
| Comparator modes | **Split** (default desktop), **Tabs**, **Stacked** (default mobile), **Scrubber** | Toggle via segmented control. |
| Drag divider | Motion `useDragControls` + CSS `clip-path` | 60fps; touch and pointer events both. |
| Device frames | Wrap iframes in toggleable "Desktop / Tablet / Mobile" mockups | Pure CSS frames, no JS. |
| Proof overlays | SVG/canvas overlay layers above live iframes | CIE-07 conversion replay, CIE-13 saliency, CIE-25 proof deltas; transparent to iframe pointer events unless toggled. |
| Version timelines | `project_versions` + timeline control | CIE-09 supports `V1 → V2 → V3 → Live` without changing the live-iframe rule. |
| Legacy site fallback | Re-host with **Fly.io** containerized PHP/Rails/WordPress (auto-stop) **OR** static-mirror via Puppeteer-driven full-page render *served as static HTML, not as an image*. | Still a live HTML iframe — never a screenshot or video. |

### 3.7 AI Suite

| Concern | Tool | Notes |
|---|---|---|
| SDK | **Vercel AI SDK 6** | `streamText`, `useChat`, `streamObject`. |
| Models | Sonnet 4.6 (deep), Haiku 4.5 (fast) | Routed by feature. |
| Gateway | Vercel AI Gateway | Observability + auto-fallback to GPT-4o-mini. |
| Chatbot | "Ask Sensei" floating drawer | RAG over case studies + FAQ + service catalog. |
| Tools | `searchProjects`, `getCaseStudy`, `bookCall` (calls into Combat Calendar), `submitLead` (calls into Combat CRM), `runAudit` | Approval-gated for write actions. |
| Audit tool | `/api/audit` → QStash → Fly.io worker → Playwright + Lighthouse CI + Claude Sonnet | Returns structured JSON: `{score_summary, top_5_issues, recommendations, mockup_ideas, estimated_lift, dojo_pulse, revenue_lift}`. |
| BYO-Site comparator | Audit worker + Cloudflare Pages previews | CIE-19 spins temporary old/new live HTML demo pairs from an audit URL. |
| Revenue modeling | `packages/revenue-core` heuristic model first, ML later | CIE-08/CIE-26 project academy revenue lift and revenue leaks from audit + benchmark inputs. |
| AI session annotation | Claude Haiku over PostHog/rrweb event streams | CIE-17 extracts buying-intent timestamps into CRM activities. |
| Generative mockup | Optional integration with Nano Banana or DALL-E 3 for hero teaser | Behind a flag. |
| Embeddings | OpenAI `text-embedding-3-small` | Re-embed on Payload `afterChange`. |
| Vector search | Neon pgvector `<=>` cosine | Re-rank top-N via Haiku. |
| Guardrails | AI SDK middleware: input filter (off-topic / prompt injection), output filter (pricing claims, timeline promises), token caps, abort on tab close | Hard limits per session. |

### 3.8 Hosting, DevOps, Observability

| Concern | Tool | Notes |
|---|---|---|
| Main hosting | **Cloudflare Pages** (Next.js 16 via `@cloudflare/next-on-pages` + nodejs_compat for Payload routes) | Apex + `www`. |
| Snapshot hosting | **Cloudflare Pages** × 50 + **Fly.io** for legacy containers | $0 / $0–3 monthly. |
| Audit worker | **Fly.io** | Auto-stop machine; ~$0–3/mo idle. |
| Database | **Neon Postgres** (Launch tier prod, free tier dev) | Branch-per-PR. |
| Cache / queue | **Upstash Redis + QStash** | Free tier for now. |
| Storage | **Cloudflare R2** | Zero egress. |
| Image CDN | **Cloudflare Images** | Native to Cloudflare; no Cloudinary. |
| Email | **Resend** | Free 3k/mo. |
| AI cost meter | **Vercel AI Gateway** | Daily budget alerts. |
| Analytics | **PostHog Cloud** + **Cloudflare Web Analytics** | 1M events / month free. |
| Error tracking | **Sentry** | 5k events / mo free. |
| Uptime | **Better Stack** | Free tier monitors all 50 snapshots. |
| Synthetic checks | **Checkly** | Daily lead-form + booking-flow happy paths. |
| Secrets | **Cloudflare Secrets** + **Doppler** for cross-env sync | Never committed. |
| CI/CD | **GitHub Actions** | Lint, typecheck, Playwright VR, Lighthouse CI, Wrangler deploy. |
| Source control | **GitHub** (private) | Conventional Commits, Husky + lint-staged. |
| Code style | **ESLint** + **Prettier** + **eslint-plugin-tailwindcss** | Pre-commit. |
| Tests | **Vitest** (unit) + **Playwright** (E2E + visual regression) | Visual regression on the comparator. |
| Type-safe SQL | **Drizzle** | No raw `pg` in app code. |
| Schema validation | **Zod** | Re-exported from Drizzle. |
| Mutation testing | **Stryker Mutator** (E-02) | Required ≥ 70 % score on `booking-core`. |
| Load / concurrency testing | **Grafana k6** (E-03) | Bookings, SSE, audit queue. |
| Chaos / resilience testing | Custom harness (E-04) | Wired in Phase 1, exercised continuously. |
| AI prompt evaluation | **promptfoo** (E-05) | Golden datasets + champion/challenger feature flag. |
| Migration linter | **Squawk** (E-08) | Forward-only with reversible plan. |
| Service Worker | **Workbox** (E-24) | `injectManifest` strategy, runtime caching, background sync. |
| Web Push | VAPID + `web-push` (E-22) | iOS 16.4+ supported on installed PWAs. |
| Session replay | **rrweb** + **rrweb-player** (E-14) | Consent-gated, scoped to comparator container. |
| Co-browse | **PartyKit** / Cloudflare Durable Objects (E-15) | Per-room cursor + state sync, ≤ 5 participants. |
| Payments | **Stripe** (Checkout + Tax + Customer Portal) (E-12) | Webhook idempotency via `processed_events`. |
| Voice I/O | Web Speech API (in) + **ElevenLabs** / **Cartesia** (out) (E-16) | Disclosure modal on first use. |
| Sequence builder | **React Flow (`@xyflow/react`)** (E-19) | Saved as `sequence_nodes` + `sequence_edges`. |
| Supply-chain advisor | **Socket.dev** + **Snyk** + **Sigstore (cosign)** + **SLSA generator** (E-29) | Network-egress allow-list in CI. |
| Trusted Types | `dompurify` Trusted-Types policy (E-28) | Required everywhere HTML is inserted. |
| Cookie banner | Custom component, category-scoped (E-30) | No SaaS; drives `consent_log` table. |
| DSAR portal | `/privacy/data-request` (E-30) | Email magic-link verified, 30-day SLA. |
| Edge personalization | Cloudflare Workers **HTMLRewriter** + Workers KV | CIE-04/CIE-16/CIE-21 rewrites safe copy slots and feature ordering by geo, referrer, UTM, niche, and session intent. |
| Beacon endpoint | Cloudflare Worker at `beacon.combatconversions.com/b.js` | CIE-24 real-user 14-day audit telemetry. |
| Snapshot automation | Wrangler API + GitHub API | CIE-06 onboarding wizard and CIE-27 demo-readiness checks. |
| Client saliency model | TensorFlow.js | CIE-13 browser-side attention prediction; lazy, cached, no server API. |

---

## 4. SYSTEM ARCHITECTURE & DATA FLOW

### 4.1 Big-picture diagram (textual)

```
                        ┌──────────────────────────────────────────────────────┐
                        │                   VISITOR (browser)                  │
                        └───────────┬───────────────────────┬──────────────────┘
                                    │                       │
       combatconversions.online  ◄─────┘                       └─────►  old-acme.combatconversions.online
       (Cloudflare Pages, Next 16)                                   new-acme.combatconversions.online
       ├── Public site (RSC + ISR + PPR)                             (Cloudflare Pages, static or Fly.io container)
       ├── /admin       (Payload 3 panel — CRM lives here)           • CSP frame-ancestors *.combatconversions.online
       ├── /book/[…]    (Combat Calendar booking flow)               • /sync-bridge.js injected at build time
       ├── /api/chat    (AI SDK → Claude streaming)                  • Sandboxed in parent
       ├── /api/audit   (queues QStash → Fly.io worker)
       ├── /api/lead    (Server Action → Combat CRM)
       ├── /api/search  (pgvector cosine + Haiku re-rank)
       ├── /api/comparator (telemetry + overlays + recordings)
       ├── /api/personalization (edge/session intent)
       ├── /api/beacon  (Live Audit Beacon collector)
       ├── /api/bookings/stream  (SSE)
       └── /api/webhooks/github  (snapshot redeploy + cache bust)
                                    │
                  ┌─────────────────┴────────────────────┐
                  ▼                                      ▼
         Neon Postgres + pgvector             Audit Worker (Fly.io)
         • Payload collections                Playwright + Lighthouse CI
         • Bookings (excl. constraint)        → writes JSON + screenshots
         • Leads / Contacts / Deals
         • projectEmbeddings
                  │
                  ▼
         Upstash Redis (Pub/Sub, BullMQ, rate limits)
         Upstash QStash (HTTP-triggered job dispatch)
         Cloudflare R2 (media + screenshots)
         Resend (email)
         (Optional) Gammu/Kannel SMS gateway
         PostHog (analytics + heatmaps + funnels + LLM observability)
         Sentry (errors)
         Better Stack (uptime)
         Cloudflare Web Analytics (Core Web Vitals at the edge)
```

### 4.2 Request lifecycles

#### A. Public case-study page
1. Visitor requests `/work/acme-bjj`.
2. Cloudflare edge serves cached HTML (PPR shell) instantly.
3. Edge fetches dynamic `metricsBefore`/`metricsAfter` and live Lighthouse from Payload Local API (RSC streaming).
4. Comparator container hydrates client-side; Motion + Lenis + GSAP attach.
5. Iframes are `loading="lazy"` — IntersectionObserver triggers them when comparator enters viewport.
6. Iframes load `old-acme.combatconversions.online` and `new-acme.combatconversions.online` from Cloudflare edge (≤100 ms TTFB each).
7. `sync-bridge.js` in each iframe posts `scroll` events; parent normalizes by scroll-height % and rebroadcasts.
8. PostHog captures `iframe_loaded`, `comparator_dragged`, `scroll_depth`, `time_on_project`.
9. CIE telemetry mirrors section dwell, CTA hover, scroll velocity, and divider path into `interaction_events`.
10. If the visitor toggles Conversion View, aggregate overlays render from `heatmap_aggregates`; if they play a Guided Moment, GSAP animates scroll + divider against live iframes.

#### B. Booking a discovery call
1. Visitor clicks "Book Discovery Call" → routed to `/book/founder/discovery-call`.
2. RSC fetches `availability_rules` + `availability_overrides` + `bookings` from Payload Local API + Drizzle.
3. Headless slot engine in `packages/booking-core` projects raw rules → local slots in viewer's tz.
4. Custom calendar UI (matches reference image) renders circular date buttons.
5. Visitor picks a date → time-slot list updates client-side from already-fetched data.
6. Visitor picks a time → Server Action creates a 90-second `holding` row, publishes `availabilityChanged`, and opens the form.
7. Other browsers subscribed to SSE hide the held slot immediately.
8. Form submits via Server Action (`confirmBookingHold`).
9. Server Action: validate Zod → verify hold token → update `holding` to `confirmed` (or `pending` when Stripe deposit is required) → if exclusion race still occurs, return friendly 409 fallback.
10. Server-side: enqueue Resend confirmation, enqueue 24h + 1h reminders into BullMQ via QStash, write `activities` row in CRM, publish Redis `availabilityChanged` event, recompute lead score.
11. Cron sweeps expired holds every 30 seconds and republishes availability.

#### C. AI audit
1. Visitor optionally uses the Revenue Leak Calculator, then enters URL on `/audit`.
2. Server Action `submitAudit` validates Zod → idempotency hash by URL → writes `auditRequests` + revenue assumptions → publishes QStash job.
3. Fly.io worker picks up job: Playwright loads URL, Lighthouse CI runs, screenshots → R2, visual/text summary extracted.
4. Worker embeds the audit summary, stores `audit_embeddings`, and queries similar projects for CIE-03/CIE-22.
5. Worker calls Claude Sonnet with the structured page summary + Lighthouse JSON; `revenue-core` computes predicted lift and Dojo Pulse.
6. Worker writes results to Postgres; calls `revalidateTag('audit:'+id)` via authenticated webhook.
7. Optionally enqueues generative-mockup, BYO-Site comparator, or sandbox variant jobs behind feature flags.
8. Sends Resend email with link to `/audit/[id]`.
9. Visitor lands on `/audit/[id]` and sees animated reveal of scores, AI commentary, predicted revenue lift, and "Sites like yours."

#### D. Snapshot redeploy via GitHub webhook
1. Developer pushes to `snapshots/old-acme` repo.
2. GitHub fires webhook → `/api/webhooks/github`.
3. We verify the HMAC signature.
4. We dispatch a Cloudflare Pages deploy hook for that specific Pages project (one-line `fetch`).
5. We mark the project as "redeploying" in the admin (status pill).
6. After Cloudflare completes (poll or webhook back), we call `revalidateTag('project:'+slug)` on the public site.
7. CIE-01 runs Lighthouse + Playwright UX micro-metrics against the affected old/new pair and writes `performance_deltas`.
8. CIE-27 runs frameability, bridge, mobile viewport, and integrity checks; admin "Demo Ready" status updates.

#### E. Live Audit Beacon report
1. Prospect installs `<script src="https://beacon.combatconversions.com/b.js" data-site="...">`.
2. Worker verifies site token and accepts minimal RUM events: Core Web Vitals, route, scroll depth, CTA clicks, device type, time-on-page.
3. Events write to partitioned `beacon_events`; daily cron summarizes into `beacon_reports`.
4. After 14 days, audit worker combines beacon data + benchmarks + revenue model into an ROI report.
5. CRM lead score jumps and the owner gets a follow-up task with the strongest observed revenue leak.

### 4.3 Data-flow invariants

| Invariant | How it's enforced |
|---|---|
| No double-bookings | Postgres `EXCLUDE USING gist (provider_id WITH =, tstzrange(start_ts, end_ts, '[)') WITH &&)` |
| Times always UTC in DB | Drizzle column types `timestamp({ withTimezone: true })`, never `timestamp({ withTimezone: false })`. Enforce via lint rule. |
| All public URLs lazily load iframes | ESLint custom rule: `<iframe>` must have `loading="lazy"`. |
| Iframable only from us | Each snapshot's `_headers` file enforces `frame-ancestors`. CI checks both files exist. |
| Comparator analytics never replace live iframes | CIE overlays render above iframes and can be disabled; they are not screenshot/video substitutes. |
| Booking holds never weaken concurrency | `holding`, `pending`, and `confirmed` all participate in the same Postgres exclusion constraint. |
| Revenue estimates are never promises | `revenue-core` always stores assumptions, confidence, and source labels; copy uses estimate language. |
| Personalization is resettable | Edge/session variants store only scoped context and expose "Reset personalization." |
| Beacon data is minimal and time-boxed | 14-day expiry, no keystrokes, no default session replay, documented uninstall. |
| All AI calls have token caps | AI SDK middleware. |
| All public-form submissions are Turnstile-verified | Middleware on every Server Action that handles form input. |
| Only signed webhooks trigger redeploys | HMAC verification. Reject within 10 ms if signature fails. |

---

## 5. REPOSITORY & MONOREPO LAYOUT

```
combat-conversions/
├── apps/
│   ├── web/                          # Next.js 16 app — public + Payload admin + CRM admin
│   │   ├── app/
│   │   │   ├── (marketing)/         # Public routes group: /, /about, /process, /work, /work/[slug], /services/[niche], /journal, /contact, /book/[…], /audit, /audit/[id]
│   │   │   ├── (payload)/           # Payload admin under /admin
│   │   │   ├── api/
│   │   │   │   ├── chat/route.ts    # AI chatbot streaming
│   │   │   │   ├── audit/route.ts   # Enqueue audit job
│   │   │   │   ├── lead/route.ts    # CRM lead capture (server action wrapper)
│   │   │   │   ├── search/route.ts  # pgvector semantic search
│   │   │   │   ├── bookings/
│   │   │   │   │   ├── route.ts     # POST create / GET availability
│   │   │   │   │   └── stream/route.ts # SSE
│   │   │   │   ├── comparator/      # telemetry, recordings, overlays, guided moments
│   │   │   │   ├── personalization/ # edge/session intent endpoints
│   │   │   │   ├── beacon/route.ts  # CIE-24 live audit beacon collector
│   │   │   │   ├── webhooks/
│   │   │   │   │   ├── github/route.ts
│   │   │   │   │   └── resend/route.ts
│   │   │   │   └── crm/             # CRM-specific endpoints (move deal, etc.)
│   │   │   ├── globals.css
│   │   │   └── layout.tsx
│   │   ├── components/              # App-specific (consumes packages/ui)
│   │   ├── lib/                     # App-specific helpers
│   │   ├── payload.config.ts        # Payload 3 root config
│   │   ├── drizzle.config.ts
│   │   ├── next.config.mjs
│   │   ├── tailwind.config.ts
│   │   ├── tsconfig.json
│   │   ├── wrangler.toml            # Cloudflare Pages deploy config
│   │   └── package.json
│   └── audit-worker/                # Node 22 service on Fly.io
│       ├── src/
│       │   ├── index.ts             # BullMQ worker entry
│       │   ├── playwright.ts
│       │   ├── lighthouse.ts
│       │   └── claude.ts
│       ├── Dockerfile
│       ├── fly.toml
│       └── package.json
├── packages/
│   ├── ui/                          # shadcn/ui v2 (forked) + Aceternity + Magic UI + custom components
│   │   ├── primitives/              # Button, Input, Dialog, Tabs, Tooltip, etc.
│   │   ├── motion/                  # Animated beam, sparkles, 3d-card
│   │   ├── booking/                 # Combat Calendar UI (the centerpiece custom component)
│   │   ├── comparator/              # Iframe comparator (split / tabs / stacked / scrubber)
│   │   ├── crm/                     # Pipeline kanban, lead row, activity feed
│   │   ├── charts/                  # Tremor wrappers
│   │   └── index.ts
│   ├── booking-core/                # Headless TypeScript engine
│   │   ├── src/
│   │   │   ├── slots.ts             # generateSlots(rules, overrides, bookings, tz, range)
│   │   │   ├── conflicts.ts
│   │   │   ├── tokens.ts            # HMAC public-link tokens
│   │   │   └── ics.ts               # .ics generation
│   │   └── tests/
│   ├── crm-core/                    # Headless CRM logic (lead scoring, pipeline transitions, email threading)
│   ├── revenue-core/                # CIE-08/CIE-26 revenue lift + leak models
│   ├── benchmark-core/              # CIE-11/CIE-14 benchmark index + Dojo Pulse scoring
│   ├── personalization-core/        # CIE-04/CIE-16/CIE-21/CIE-23 targeting and intent rules
│   ├── comparator-protocol/         # E-01 + CIE-05 postMessage schemas and bridge template
│   ├── db/                          # Drizzle schema + migrations
│   │   ├── schema/
│   │   │   ├── auth.ts              # Payload auth tables (mirrored)
│   │   │   ├── projects.ts
│   │   │   ├── bookings.ts          # bookings, availability_rules, availability_overrides, event_types
│   │   │   ├── crm.ts               # leads, contacts, deals, pipelines, activities, tasks, threads
│   │   │   ├── audit.ts
│   │   │   ├── analytics.ts
│   │   │   ├── conversion-intelligence.ts
│   │   │   └── embeddings.ts
│   │   ├── migrations/
│   │   ├── client.ts                # drizzle client w/ Neon http driver
│   │   └── index.ts
│   ├── ai/                          # AI SDK wrappers, prompts, guardrails
│   │   ├── chat.ts
│   │   ├── audit.ts
│   │   ├── embeddings.ts
│   │   ├── scoring.ts
│   │   ├── guardrails.ts
│   │   └── prompts/
│   │       ├── sensei.system.md
│   │       ├── audit.system.md
│   │       └── search-rerank.system.md
│   └── config/                      # Shared tsconfig, eslint, tailwind, prettier
│       ├── tsconfig.base.json
│       ├── tailwind.preset.ts
│       ├── eslint.config.js
│       └── prettier.config.js
├── snapshots/                       # 50 child Cloudflare Pages projects (git submodules or independent repos)
│   ├── old-acme/
│   ├── new-acme/
│   ├── old-encinitas-jiu-jitsu/
│   ├── new-encinitas-jiu-jitsu/
│   └── ... (50 total)
├── workers/
│   ├── personalization/             # Cloudflare Worker HTMLRewriter slots for CIE-04/CIE-21
│   └── beacon/                      # CIE-24 one-line Live Audit Beacon worker
├── .github/
│   ├── workflows/
│   │   ├── ci.yml                   # lint, typecheck, test, Lighthouse CI, Playwright VR
│   │   ├── deploy-web.yml           # Wrangler Pages deploy on push to main
│   │   ├── deploy-snapshots.yml     # matrix deploy of any changed snapshot
│   │   └── audit-worker.yml         # Fly.io deploy
│   └── CODEOWNERS
├── .vscode/
│   ├── settings.json
│   └── extensions.json
├── .husky/
├── docker-compose.dev.yml           # local Postgres, Redis, optional Postfix
├── pnpm-workspace.yaml
├── turbo.json
├── package.json
├── PLAN.md                          # this file
├── ARCHITECTURE.txt                 # legacy
├── custom-booking-system.txt        # legacy
├── calendar.png                     # the reference design
└── README.md
```

### 5.1 Why this layout

- **One Next.js app holds public + admin + CRM + booking** — Payload 3 lives inside `apps/web/app/(payload)`. Public marketing routes live inside `apps/web/app/(marketing)`. Both share auth via the Payload runtime context. Single deploy, single build, single set of env vars.
- **Audit worker is its own app** — Playwright + Lighthouse CI need a stateful Node process and Chromium binaries; not viable inside a Cloudflare Worker.
- **`packages/db` owns the schema** — both Payload and the rest of the app import the same Drizzle types; one migration history; one source of truth.
- **`packages/booking-core` and `packages/crm-core` are pure-TS** — testable in isolation, no React, no Next, no DB driver. The DB calls happen one layer up in the app.
- **Snapshots are siblings, not children** — each is a separate Cloudflare Pages project with its own deploy lifecycle, custom domain, and CSP. Treating them as sub-apps would couple their build to the main app and explode bundle size.

### 5.2 Path aliases (tsconfig.base.json)

```json
{
  "compilerOptions": {
    "baseUrl": ".",
    "paths": {
      "@cc/ui/*": ["packages/ui/*"],
      "@cc/booking-core/*": ["packages/booking-core/src/*"],
      "@cc/crm-core/*": ["packages/crm-core/src/*"],
      "@cc/db/*": ["packages/db/*"],
      "@cc/ai/*": ["packages/ai/*"],
      "@cc/config/*": ["packages/config/*"]
    }
  }
}
```

---

## 6. DOMAIN & DNS STRATEGY

| Hostname | Purpose | Hosting |
|---|---|---|
| `combatconversions.online` | Apex — main portfolio | Cloudflare Pages (proxied, orange cloud) |
| `www.combatconversions.online` | 308 redirect → apex | Cloudflare DNS rule |
| `*.combatconversions.online` | Wildcard for snapshot deployments and admin subdomains | Cloudflare DNS wildcard A/AAAA |
| `old-{slug}.combatconversions.online` | Old client site iframe target | Cloudflare Pages (one project per slug) |
| `new-{slug}.combatconversions.online` | New client site iframe target | Cloudflare Pages (one project per slug) |
| `audit.combatconversions.online` | Optional public audit landing page | Same Pages project as apex (rewrite) |
| `cdn.combatconversions.online` | Cloudflare Images delivery domain | Cloudflare Images |
| `api.combatconversions.online` | Reserved for future split-out of the API | currently rewrites to apex `/api/*` |
| `mail.combatconversions.online` | Resend domain MX/SPF/DKIM/DMARC | Resend domain verification |

DNS is fully Cloudflare-managed. SPF, DKIM, DMARC for Resend are added on day 1.

---

## 7. THE 10-PHASE IMPLEMENTATION BLUEPRINT

Each phase has: **Goals**, **Deliverables**, **Detailed task breakdown**, **Files touched / created**, **Acceptance criteria**, and **Exit checklist**. Phases are sequential but contain internal parallelization opportunities; a solo dev with Claude Code should expect ~1–1.5 weeks per phase, ~12 weeks total.

---

### PHASE 1 — Foundation, Tooling & Infrastructure Bootstrap

**Goal:** A runnable, deployable, monitored, type-safe scaffold with empty pages but every infra cable plugged in. By end of phase, pushing to `main` deploys to Cloudflare Pages and the Payload admin loads (empty) at `/admin`.

#### 1.1 Workspace bootstrap

- Initialize the monorepo: `pnpm init`, `pnpm-workspace.yaml`, Turborepo config.
- Add the `apps/web`, `apps/audit-worker`, `packages/{ui,booking-core,crm-core,db,ai,config}` directories.
- Wire `turbo.json` with pipelines: `build`, `dev`, `lint`, `typecheck`, `test`, `e2e`.

#### 1.2 Base tooling

- TypeScript 5.6 with `strict: true`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`.
- ESLint flat config: `@typescript-eslint`, `eslint-plugin-react`, `eslint-plugin-tailwindcss`, `eslint-plugin-import`, `eslint-plugin-unused-imports`. Custom rule: forbid `<iframe>` without `loading="lazy"`.
- Prettier with `prettier-plugin-tailwindcss` (sorts class names automatically with the Tailwind 4 preset).
- Husky + lint-staged: lint + typecheck + format on `pre-commit`; `commitlint` on `commit-msg` (Conventional Commits).
- VSCode: `.vscode/settings.json` enabling on-save format, ESLint codeActions, recommended extensions in `.vscode/extensions.json`.
- `.editorconfig` for cross-editor consistency.
- `.gitignore` for Node, Next, Wrangler, Drizzle, .env files.
- `.npmrc` with `auto-install-peers=true`, `strict-peer-dependencies=false`.

#### 1.3 Next.js 16 app scaffold

- `npx create-next-app@latest apps/web --ts --tailwind --app --eslint --turbopack`.
- Upgrade Tailwind to **v4** (Oxide). Replace `tailwind.config.ts` with the v4 CSS-first `@theme { ... }` block in `globals.css`. Move tokens to `packages/config/tailwind.preset.ts` and import.
- Install: `next@16`, `react@19`, `react-dom@19`, `@types/react`, `tailwindcss@4`, `@tailwindcss/postcss`, `lucide-react`, `clsx`, `class-variance-authority`, `tailwind-merge`, `zod`, `react-hook-form`, `@hookform/resolvers`.
- Configure `next.config.mjs`:
  - `experimental: { ppr: 'incremental', useCache: true, reactCompiler: true }`
  - `images.loader = 'custom'`, `loaderFile = './lib/cloudflare-image-loader.ts'`.
  - `@cloudflare/next-on-pages` build adapter once we add the Cloudflare deploy step.
  - Turbopack as default bundler.
- Add a placeholder `app/layout.tsx` with `<html lang="en">`, root font, theme provider.
- Add a placeholder `app/(marketing)/page.tsx` returning "Combat Conversions — Coming Soon" plus the eventual nav skeleton.

#### 1.4 Cloudflare Pages deploy pipeline

- Install Wrangler globally (`pnpm add -wD wrangler`).
- `apps/web/wrangler.toml` with the Pages project name, compatibility date, `nodejs_compat` flag (required for Payload 3's Node-only modules).
- GitHub Actions workflow `.github/workflows/deploy-web.yml`: on push to `main`, run `pnpm install`, `pnpm turbo build --filter=web`, then `npx wrangler pages deploy apps/web/.vercel/output/static`.
- Add the deploy hook URL as a repo secret; Cloudflare project is connected via the Pages Direct Upload route so we never depend on the Pages git integration's outdated build images.
- Configure the apex domain `combatconversions.online` and `www` redirect.

#### 1.5 Database & Drizzle stub

- Sign up Neon, create `combat-conversions-prod` and `combat-conversions-dev` projects.
- Enable `pgvector` extension on both (Neon UI → Extensions → pgvector).
- `packages/db/drizzle.config.ts` pointing at `DATABASE_URL`.
- `packages/db/client.ts` exporting a Drizzle client built on the Neon HTTP driver (`@neondatabase/serverless` + `drizzle-orm/neon-http`).
- Empty schema files in `packages/db/schema/` ready to be populated in Phase 2.

#### 1.6 Payload 3 install

- `pnpm dlx create-payload-app --use-pnpm` inside `apps/web`, choose Next.js native, choose Drizzle Postgres adapter.
- Move generated `payload.config.ts` to `apps/web/payload.config.ts`. Configure Drizzle adapter to use `packages/db/client.ts`'s connection.
- Add `(payload)` route group with the auto-generated admin route handler.
- Visit `/admin` locally; confirm the empty Payload panel renders.

#### 1.7 Secrets management

- Doppler project `combat-conversions` with environments `dev`, `preview`, `prod`.
- Sync to Cloudflare Pages env vars via Doppler's Cloudflare integration.
- Document required vars in `.env.example`:
  - `DATABASE_URL`
  - `PAYLOAD_SECRET`
  - `RESEND_API_KEY`
  - `ANTHROPIC_API_KEY`
  - `OPENAI_API_KEY`
  - `UPSTASH_REDIS_REST_URL`
  - `UPSTASH_REDIS_REST_TOKEN`
  - `UPSTASH_QSTASH_TOKEN`
  - `CF_R2_ACCOUNT_ID`, `CF_R2_ACCESS_KEY`, `CF_R2_SECRET_KEY`, `CF_R2_BUCKET`
  - `CF_TURNSTILE_SECRET`, `NEXT_PUBLIC_CF_TURNSTILE_SITE_KEY`
  - `GITHUB_WEBHOOK_SECRET`
  - `POSTHOG_KEY`, `POSTHOG_HOST`
  - `SENTRY_DSN`

#### 1.8 Observability skeleton

- Sentry project, install `@sentry/nextjs`, run init, add to `next.config.mjs`.
- PostHog: install `posthog-js` (client) + `posthog-node` (server actions). Add a `<PostHogProvider>` in the root layout. Cookieless mode.
- Better Stack: monitor `combatconversions.online/healthz` (returns `{ ok: true }` from a simple route handler).
- Cloudflare Web Analytics: enable on the apex domain.

#### 1.9 Local development environment

- `docker-compose.dev.yml` with Postgres 16 + Redis 7 (optional, since Neon dev branch + Upstash work fine without Docker).
- `pnpm dev` runs Turbo's `dev` pipeline: starts Next.js, hot-reload.

#### 1.10 Branch strategy

- `main` = production.
- `dev` = staging (deploys to a separate Cloudflare Pages project: `combat-conversions-staging`).
- Feature branches deploy to Cloudflare Pages preview environments. Each gets a Neon DB branch via the `neon-dev` GitHub Action.

#### 1.11 Chaos / resilience testing harness (E-04)

A first-class fault-injection layer is wired in **before** any business logic depends on it, so we never have to retrofit failure handling.

- **Tooling**:
  - `@chaos-toolkit/cli` (or a homegrown `scripts/chaos.ts`) for declarative failure scenarios.
  - **Toxiproxy** (Docker) in front of Postgres/Redis for local latency/loss injection during E2E.
  - A custom **`FailureInjector`** middleware in `apps/web/middleware.ts` that — only when `process.env.CHAOS=1` — randomly degrades responses according to a sampled budget.

- **Scenarios in the matrix** (each is a dedicated CI job, runs nightly on `dev`):
  1. **SSE disconnect storm** — 50% of `/api/bookings/stream` connections forcibly closed every 30 s; verify the booking calendar reconnects with exponential backoff and never serves stale slots.
  2. **Redis Pub/Sub blackhole** — Upstash Redis returns 503 for 60 s; verify booking writes still land in Postgres and a "degraded real-time" banner appears.
  3. **QStash dead-letter** — every audit job fails twice then succeeds; verify exactly one user-facing email is sent (idempotency).
  4. **AI provider failover** — Anthropic returns 529 for 90 s; verify Vercel AI Gateway falls back to GPT-4o-mini and the chatbot UI shows a "limited mode" hint.
  5. **Cloudflare Pages snapshot 404** — one snapshot URL returns 404; verify the comparator surfaces a "Re-deploy snapshot" admin alert instead of a broken iframe.
  6. **Neon cold-start** — kill the connection pool; verify retry logic in Drizzle wrapper recovers within 5 s.
  7. **Resend webhook flood** — 1000 inbound events in 10 s; verify the threading endpoint dedupes via `Message-ID`.

- **Output**: every scenario emits a structured Sentry "chaos-pass" / "chaos-fail" event, a PostHog `chaos_run` metric, and a short Markdown report archived in `docs/chaos/{date}.md`.

- **Wired in Phase 1, exercised continuously**: the harness exists from day one even though most scenarios are no-ops until their feature lands. Every later phase that adds a new failure surface adds a corresponding scenario.

#### 1.12 Supply-chain security baseline (E-29 — kickoff portion)

The supply-chain posture is established **on day one** so we never ship a release without it.

- **Lockfile integrity**: `pnpm-lock.yaml` is committed; CI fails if `--frozen-lockfile` install detects drift.
- **Socket.dev** GitHub App installed on the repo; PRs that introduce risky transitive deps (typosquatted, install-script-laden, recently-published) are auto-blocked.
- **Snyk** open-source vulnerability scan runs on every PR via `snyk test` (free tier).
- **`pnpm audit --audit-level=high`** as a CI step — high/critical CVEs fail the build.
- **OpenSSF Scorecard** action runs weekly and posts results to `docs/security/scorecard.md`.
- **Dependency review** via GitHub's built-in `actions/dependency-review-action@v4` blocks PRs that add GPL-incompatible licenses.
- **Sigstore `cosign`** used to sign every Wrangler-uploaded artifact; signature is verified by a `verify-deploy.yml` job before traffic is shifted.
- **SBOM generation** via `cyclonedx-npm` runs on every release; SBOM uploaded as an artifact and stored in R2 under `compliance/sbom/{git-sha}.cdx.json`.
- **Secrets scanning**: Gitleaks pre-commit hook + GitHub secret scanning push protection enabled.

The full hardened version (artifact attestation, SLSA Level 3 build provenance, network-egress allow-list in CI runners) lands in **§9.14 (E-29 finalized)**.

**Acceptance criteria for Phase 1**

- [ ] `pnpm install` succeeds in a clean clone.
- [ ] `pnpm dev` starts the Next.js app at `localhost:3000` with the placeholder home page.
- [ ] `/admin` loads the empty Payload panel.
- [ ] Pushing to `main` produces a green build that deploys to Cloudflare Pages within 5 minutes.
- [ ] `combatconversions.online` resolves over HTTPS.
- [ ] Sentry captures a deliberately thrown error from a test route.
- [ ] PostHog dashboard records a `pageview` event.
- [ ] Better Stack shows the `/healthz` endpoint as up.

---

### PHASE 2 — Database, Drizzle Schema & Payload CMS 3 Wiring

**Goal:** Complete relational + vector schema, all Payload collections defined, migrations deployed, seeders runnable. Drizzle is the single source of truth; Payload references the same tables.

#### 2.1 Schema design — projects & content

`packages/db/schema/projects.ts`:

```ts
export const niches = pgEnum('niche', [
  'bjj', 'mma', 'muay_thai', 'krav_maga', 'karate',
  'taekwondo', 'kickboxing', 'mixed', 'judo', 'wrestling'
]);

export const projects = pgTable('projects', {
  id: uuid('id').primaryKey().defaultRandom(),
  slug: text('slug').notNull().unique(),
  clientName: text('client_name').notNull(),
  clientLocation: text('client_location'),
  niche: niches('niche').notNull(),
  tagline: text('tagline').notNull(),
  summary: jsonb('summary').notNull(),       // Lexical-serialized rich text
  caseStudy: jsonb('case_study').notNull(),  // Lexical with custom blocks
  oldUrl: text('old_url').notNull(),
  newUrl: text('new_url').notNull(),
  oldRepo: text('old_repo'),
  newRepo: text('new_repo'),
  metricsBefore: jsonb('metrics_before').$type<Metrics>().notNull(),
  metricsAfter: jsonb('metrics_after').$type<Metrics>().notNull(),
  conversionLift: text('conversion_lift'),
  keyFeatures: jsonb('key_features').$type<KeyFeature[]>().notNull(),
  techStack: jsonb('tech_stack').$type<string[]>().notNull(),
  testimonialId: uuid('testimonial_id').references(() => testimonials.id),
  publishedAt: timestamp('published_at', { withTimezone: true }),
  featured: boolean('featured').default(false).notNull(),
  order: integer('order').default(0).notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
});
```

Plus `testimonials`, `tech`, `pages`, `media`, `journal_posts`.

#### 2.2 Schema design — bookings (the integrity-critical part)

`packages/db/schema/bookings.ts`:

```ts
export const eventTypes = pgTable('event_types', {
  id: uuid('id').primaryKey().defaultRandom(),
  providerId: uuid('provider_id').notNull().references(() => providers.id),
  slug: text('slug').notNull(),
  name: text('name').notNull(),
  description: text('description'),
  durationMinutes: integer('duration_minutes').notNull(),
  bufferBeforeMinutes: integer('buffer_before_minutes').default(0).notNull(),
  bufferAfterMinutes: integer('buffer_after_minutes').default(0).notNull(),
  minNoticeMinutes: integer('min_notice_minutes').default(60).notNull(),
  maxFutureDays: integer('max_future_days').default(60).notNull(),
  color: text('color').default('#1A57FF').notNull(),
  isActive: boolean('is_active').default(true).notNull(),
}, (t) => ({
  uniqueSlug: unique().on(t.providerId, t.slug),
}));

export const availabilityRules = pgTable('availability_rules', { /* day_of_week, start_time, end_time, timeZone, validFrom, validUntil */ });
export const availabilityOverrides = pgTable('availability_overrides', { /* startTs, endTs, kind: open|closed, reason */ });

export const bookings = pgTable('bookings', {
  id: uuid('id').primaryKey().defaultRandom(),
  providerId: uuid('provider_id').notNull().references(() => providers.id),
  eventTypeId: uuid('event_type_id').notNull().references(() => eventTypes.id),
  customerName: text('customer_name').notNull(),
  customerEmail: text('customer_email').notNull(),
  customerPhone: text('customer_phone'),
  customerTimezone: text('customer_timezone').notNull(),
  publicToken: text('public_token').unique().notNull(),
  startTs: timestamp('start_ts', { withTimezone: true }).notNull(),
  endTs: timestamp('end_ts', { withTimezone: true }).notNull(),
  status: bookingStatus('status').default('confirmed').notNull(),  // holding | pending | confirmed | cancelled | no_show
  holdExpiresAt: timestamp('hold_expires_at', { withTimezone: true }),
  meta: jsonb('meta'),
  version: integer('version').default(0).notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
});
```

In a separate raw-SQL migration we add the **exclusion constraint**:

```sql
CREATE EXTENSION IF NOT EXISTS btree_gist;
ALTER TABLE bookings
  ADD CONSTRAINT bookings_no_overlap
  EXCLUDE USING gist (
    provider_id WITH =,
    event_type_id WITH =,
    tstzrange(start_ts, end_ts, '[)') WITH &&
  ) WHERE (status IN ('confirmed', 'pending', 'holding'));
```

Plus indexes:

```sql
CREATE INDEX idx_bookings_provider_time ON bookings (provider_id, start_ts);
CREATE INDEX idx_bookings_range ON bookings USING gist (provider_id, tstzrange(start_ts, end_ts, '[)'));
CREATE INDEX idx_bookings_expiring_holds ON bookings (hold_expires_at) WHERE status = 'holding';
CREATE INDEX idx_overrides_range ON availability_overrides (provider_id, start_ts, end_ts);
```

`booking_events` (audit trail):

```ts
export const bookingEvents = pgTable('booking_events', {
  id: bigserial('id', { mode: 'number' }).primaryKey(),
  bookingId: uuid('booking_id').notNull().references(() => bookings.id, { onDelete: 'cascade' }),
  eventType: bookingEventType('event_type').notNull(), // created | confirmed | cancelled | rescheduled | no_show
  oldStartTs: timestamp('old_start_ts', { withTimezone: true }),
  oldEndTs: timestamp('old_end_ts', { withTimezone: true }),
  newStartTs: timestamp('new_start_ts', { withTimezone: true }),
  newEndTs: timestamp('new_end_ts', { withTimezone: true }),
  reason: text('reason'),
  actorUserId: uuid('actor_user_id'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});
```

#### 2.3 Schema design — Combat CRM

`packages/db/schema/crm.ts`:

```ts
export const leadStatus = pgEnum('lead_status', ['new', 'contacted', 'qualified', 'proposal', 'won', 'lost', 'archived']);

export const leads = pgTable('leads', {
  id: uuid('id').primaryKey().defaultRandom(),
  email: text('email').notNull(),
  name: text('name'),
  phone: text('phone'),
  academyName: text('academy_name'),
  currentSiteUrl: text('current_site_url'),
  niche: niches('niche'),
  monthlyRevenueRange: text('monthly_revenue_range'),
  message: text('message'),
  source: text('source').notNull(),       // hero | nav | exit-intent | audit | chatbot | calendar
  referrer: text('referrer'),
  utmSource: text('utm_source'),
  utmMedium: text('utm_medium'),
  utmCampaign: text('utm_campaign'),
  utmTerm: text('utm_term'),
  utmContent: text('utm_content'),
  country: text('country'),
  region: text('region'),
  city: text('city'),
  score: integer('score').default(0).notNull(),
  status: leadStatus('status').default('new').notNull(),
  ownerId: uuid('owner_id'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  lastTouchedAt: timestamp('last_touched_at', { withTimezone: true }).defaultNow().notNull(),
}, (t) => ({
  emailIdx: index('idx_leads_email').on(t.email),
  scoreIdx: index('idx_leads_score').on(t.score),
}));

export const pipelines = pgTable('pipelines', { /* … */ });
export const pipelineStages = pgTable('pipeline_stages', { /* pipelineId, name, order, probability */ });
export const deals = pgTable('deals', { /* leadId, pipelineId, stageId, amount, currency, expectedCloseDate, … */ });
export const activities = pgTable('activities', {
  id: uuid('id').primaryKey().defaultRandom(),
  leadId: uuid('lead_id').references(() => leads.id),
  type: activityType('type').notNull(), // page_view, comparator_drag, audit_started, audit_completed, email_opened, email_clicked, form_submit, call_booked, sms_sent, note_added, status_changed
  data: jsonb('data'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});
export const tasks = pgTable('tasks', { /* … */ });
export const notes = pgTable('notes', { /* … */ });
export const emailThreads = pgTable('email_threads', { /* … */ });
export const emailMessages = pgTable('email_messages', { /* … */ });
export const smsThreads = pgTable('sms_threads', { /* … */ });
```

#### 2.4 Schema design — audit & embeddings

```ts
export const auditRequests = pgTable('audit_requests', {
  id: uuid('id').primaryKey().defaultRandom(),
  url: text('url').notNull(),
  urlHash: text('url_hash').notNull(),
  email: text('email'),
  status: auditStatus('status').default('queued').notNull(), // queued | running | succeeded | failed
  lighthouseJson: jsonb('lighthouse_json'),
  desktopScreenshotUrl: text('desktop_screenshot_url'),
  mobileScreenshotUrl: text('mobile_screenshot_url'),
  aiSummary: jsonb('ai_summary'),
  mockupImageUrl: text('mockup_image_url'),
  leadCaptured: boolean('lead_captured').default(false).notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  completedAt: timestamp('completed_at', { withTimezone: true }),
});

export const projectEmbeddings = pgTable('project_embeddings', {
  id: bigserial('id', { mode: 'number' }).primaryKey(),
  projectId: uuid('project_id').notNull().references(() => projects.id, { onDelete: 'cascade' }),
  chunk: text('chunk').notNull(),
  embedding: vector('embedding', { dimensions: 1536 }).notNull(),
}, (t) => ({
  embeddingIdx: index('embedding_idx').using('hnsw', t.embedding.op('vector_cosine_ops')),
}));
```

#### 2.12 Schema design — conversion intelligence expansion (CIE-01 → CIE-30)

`packages/db/schema/conversion-intelligence.ts` centralizes the new `enhancements.txt` data model so the features share tables instead of creating parallel silos.

- **Proof and performance deltas** (CIE-01, CIE-25):
  - `performance_deltas` (id, projectId, versionId?, source: `deploy|nightly|manual`, oldSnapshotUrl, newSnapshotUrl, lighthouseBefore jsonb, lighthouseAfter jsonb, coreWebVitalsBefore jsonb, coreWebVitalsAfter jsonb, uxMicroMetricsBefore jsonb, uxMicroMetricsAfter jsonb, computedDeltas jsonb, createdAt).
  - `proof_delta_cards` (projectId, metricKey, beforeValue, afterValue, displayLabel, displayFormat, sortOrder, isPublic).
- **Comparator behavior and overlays** (CIE-05, CIE-07, CIE-13, CIE-17):
  - `interaction_events` (id, sessionId, leadId?, projectId, versionId?, side, eventType, x, y, scrollRatio, dividerRatio, viewport, data jsonb, createdAt) partitioned monthly.
  - `heatmap_aggregates` (projectId, versionId?, side, deviceMode, zoneKey, clickCount, deadClickCount, rageClickCount, hoverMs, dwellMs, scrollDepthP50, scrollDepthP90, updatedAt).
  - `click_targets` (projectId, side, selectorHash, label, role, x, y, width, height, ctaKind, lastSeenAt).
  - `session_annotations` (recordingId, leadId?, projectId, timestampMs, label, summary, buyingIntentScore, source: `ai|manual`).
  - `saliency_maps` (projectId, versionId?, side, deviceMode, modelVersion, mapUrl, dominantFocus jsonb, createdAt) for Ghost Dojo cached outputs when the client-side model exports a reviewed map.
- **Project evolution and guided storytelling** (CIE-02, CIE-09):
  - `project_versions` (id, projectId, label, snapshotUrl, repoUrl, deploymentHash, versionKind: `old|iteration|new|live`, launchedAt, sortOrder, metrics jsonb).
  - `highlight_moments` (id, projectId, versionId?, label, description, scrollRatio, dividerRatio, deviceMode, durationMs, sortOrder, isPublic).
- **Similarity, benchmarks, and branded scores** (CIE-03, CIE-11, CIE-14, CIE-22):
  - `audit_embeddings` (auditRequestId, chunk, embedding vector(1536), featureSummary jsonb).
  - `academy_benchmarks` (id, niche, city, region, sampleSize, metricKey, p10, p25, p50, p75, p90, topPerformerValue, updatedAt).
  - `dojo_pulse_scores` (entityType: `audit|project|beacon`, entityId, score, inputs jsonb, componentScores jsonb, confidence, createdAt).
  - `similarity_matches` (sourceType: `audit|lead|project`, sourceId, targetProjectId, distance, reason jsonb, createdAt).
- **Revenue modeling and sandboxing** (CIE-08, CIE-12, CIE-19, CIE-24, CIE-26):
  - `revenue_models` (id, leadId?, auditRequestId?, assumptions jsonb, projectedMonthlyLiftLow, projectedMonthlyLiftHigh, estimatedTrialIncreasePct, estimatedMobileConversionLiftPct, confidence, createdAt).
  - `conversion_coefficients` (metricKey, niche, source, coefficient, minValue, maxValue, confidence, updatedAt).
  - `byo_comparator_runs` (id, auditRequestId, oldSnapshotUrl, generatedSnapshotUrl, cloudflareProjectIds jsonb, expiresAt, status, createdAt).
  - `simulation_variants` (id, leadId?, auditRequestId?, prompt, variantKind, generatedHtmlUrl, assumptions jsonb, estimatedImpact jsonb, expiresAt, status).
  - `beacon_sites`, `beacon_sessions`, `beacon_events`, and `beacon_reports` for the 14-day Live Audit Beacon; raw events are partitioned monthly and summarized daily.
- **CRM intelligence and offer experimentation** (CIE-10, CIE-15, CIE-18, CIE-23, CIE-28, CIE-29):
  - `lead_intelligence` (leadId, techStack jsonb, sophisticationLevel, painPoints jsonb, likelyBudgetRange, urgencyScore, objectionPredictions jsonb, proposalScaffold jsonb, refreshedAt).
  - `lead_enrichment_runs` (id, leadId, trigger: `created|nightly|pre_call|manual`, status, costCents, findings jsonb, createdAt).
  - `lead_belt_promotions` (id, leadId, fromBelt, toBelt, reason, scoreBefore, scoreAfter, createdAt).
  - `intent_timeline_explanations` (leadId, score, whyHot jsonb, topSignals jsonb, generatedAt).
  - `pain_points` (id, sessionId, leadId?, optionKey, freeText, pagePath, createdAt).
  - `offer_experiment_kits` (id, slug, name, heroCopy, ctaCopy, auditPromptFrame, emailFollowupTemplateId, crmTag, successMetric, status).
  - `offer_experiment_assignments` (kitId, sessionId, leadId?, variant, assignedAt, convertedAt?).
- **Snapshot operations and execution control** (CIE-06, CIE-27, CIE-30):
  - `snapshot_onboarding_runs` (id, projectId?, clientName, niche, oldUrl, newRepoUrl, status, steps jsonb, createdById, createdAt, completedAt).
  - `snapshot_health_checks` (id, projectId, side, url, deploymentHash, httpStatus, frameable, bridgeVersion, scrollSyncOk, mobileViewportOk, integrityReport jsonb, checkedAt).
  - `phase_scope_budgets` (phase, maxDays, mustShip jsonb, stretch jsonb, killCriteria jsonb, owner, status).

All CIE tables that carry visitor behavior reference `consent_log` where applicable and must be included in DSAR export/delete coverage (E-30). Tables with high write volume (`interaction_events`, `beacon_events`, `offer_experiment_assignments`) use the same partitioning and archival rules as `activities`.

#### 2.5 Payload collections wire-up

Every table above gets a corresponding Payload Collection in `apps/web/payload.config.ts`. Use Payload's Drizzle Postgres adapter so the same tables are read by Payload's local API. Custom fields, hooks, and access control:

- `projects.access`: read = public; create/update/delete = role:admin or editor.
- `leads.access`: read/update = role:admin or lead-viewer.
- `bookings.access`: read = admin; create via Server Action only (not via admin UI directly to avoid bypassing the exclusion check).
- Hooks:
  - `projects.afterChange`: re-embed chunks → upsert `project_embeddings`.
  - `projects.afterChange`: `revalidateTag('projects')` and `revalidateTag('project:'+slug)`.
  - `leads.afterChange`: recompute score, push activity row, optionally trigger SMS to owner if score ≥60.

#### 2.6 Migrations

- `pnpm drizzle-kit generate` produces SQL migrations.
- Hand-edit to add the GIST exclusion constraint, the HNSW vector index, and any check constraints Drizzle can't express directly.
- `pnpm drizzle-kit migrate` runs against the dev branch.
- CI step: `drizzle-kit migrate` runs against the prod branch only on `main` deploys, gated by a `migrations: true` step.

#### 2.7 Seed data

`apps/web/scripts/seed.ts` seeds:
- The single admin provider (you).
- Two event types: `discovery-call` (30 min), `audit-review` (45 min).
- Default availability rules: Mon–Fri 09:00–18:00 PT, with a buffer of 15 min after each meeting.
- 3 demo projects with lorem case studies pointing at placeholder Cloudflare Pages snapshots.
- A pipeline `Sales` with stages: Qualified → Discovery Booked → Audit Sent → Proposal → Won/Lost.

#### 2.8 Read replicas + table partitioning (E-06)

High-volume tables get partitioned at design time so we never have to do a midnight pg_partman migration under traffic.

- **Partitioned tables** (declarative `PARTITION BY RANGE (created_at)` with monthly partitions, auto-rolled by `pg_partman` cron — Neon supports `pg_partman` extension):
  - `activities` — every CRM event row; expected millions/year. Monthly partitions, `default` partition for safety, automatic creation 12 months ahead and detach + archive after 24 months.
  - `booking_events` — every state transition. Same scheme.
  - `audit_requests` — quarterly partitions (smaller volume but each row carries Lighthouse JSON ~50 KB).
  - `chat_messages` — monthly partitions.
  - `email_messages` — monthly partitions.
- **Read replicas**: Neon Launch tier ships **read-only branches**. We pin the primary endpoint for writes and a labeled `analytics` read replica for:
  - Tremor dashboards (`/admin/reports`).
  - Lead-score recompute jobs.
  - The PostHog reverse ETL syncs.
  - Any endpoint marked `useCache({ tags: ['read-replica'] })`.
- **Drizzle wiring**: two clients exported from `packages/db/client.ts` — `db` (writer) and `dbReplica` (reader). A lightweight ESLint rule rejects writer use inside files matching `**/reports/**` or `**/analytics/**`.
- **Replica lag awareness**: every read-replica response carries an `x-replica-lag-ms` header surfaced in Sentry breadcrumbs; queries that need read-after-write consistency (booking confirmation, lead-score read after activity insert) hit the writer.
- **Archival path**: detached partitions older than 24 months are dumped to R2 (`archive/postgres/{table}/{partition}.csv.zst`) and dropped from Postgres. Restore tooling lives in `scripts/restore-partition.ts`.

#### 2.9 Connection pooling strategy (E-07)

Cloudflare Workers + Postgres is a known cold-start trap. We solve it three ways.

- **Neon HTTP driver** (`@neondatabase/serverless` + `drizzle-orm/neon-http`) for the **majority** of edge routes — every request opens a stateless HTTP fetch, so there is no pool to drain. This is the default for RSC reads, server actions, and API routes.
- **Neon Pooler** (PgBouncer in transaction mode) for the audit worker, the BullMQ workers on Fly.io, and any long-running cron job. Connection string carries `?pgbouncer=true&connect_timeout=10`.
- **Direct connection** (no pooler) is reserved for migrations only — `drizzle-kit migrate` runs against the unpooled URL because PgBouncer transaction-mode breaks `CREATE INDEX CONCURRENTLY`.
- **Driver selection table** lives in `packages/db/README.md` so future contributors don't pick the wrong client.
- **Cold-start mitigation**:
  - Neon "always-on" turned on for the prod branch (Launch tier feature) so the compute never auto-suspends.
  - A 1-minute "warmer" Cloudflare Cron Trigger pings `/api/health/db` to keep the HTTP driver's TCP stack warm at the edge.
  - Drizzle calls wrapped in a `withRetry` helper: 3 attempts, 50 ms / 200 ms / 800 ms backoff on `ECONNRESET` and `Connection terminated unexpectedly`.

#### 2.10 Migration safety protocol (E-08)

We pre-empt every common Postgres migration disaster.

- **Forward-only with reversible plan**: every migration ships with both an `up.sql` and a hand-written `down.sql`. The `down.sql` is **not** auto-run — it exists as the documented rollback recipe. We never apply destructive ops (drop column, drop table, rename) without a two-release deprecation cycle.
- **Shadow database**: every PR runs migrations against a freshly-cloned Neon branch named `shadow-{pr-number}` and replays a representative production-shaped seed (10 k projects, 1 M activities). The PR fails if any migration takes >30 s on the shadow.
- **Migration linter**: **Squawk** (`squawk lint migrations/*.sql`) catches the dangerous patterns:
  - `ADD COLUMN ... NOT NULL` without default → blocked.
  - `ALTER COLUMN TYPE` that rewrites the table → blocked unless flagged with `-- squawk-ignore: required-rewrite` and an attached runbook.
  - Missing `CONCURRENTLY` on `CREATE INDEX` → blocked on tables >100 MB.
- **Lock-timeout**: every migration `BEGIN`s with `SET lock_timeout = '5s'; SET statement_timeout = '60s';` so a stuck migration aborts instead of holding ACCESS EXCLUSIVE on a hot table.
- **Online-safe patterns documented**: `docs/migrations.md` codifies the canonical recipes (add nullable column → backfill → set NOT NULL; rename column via add-new-write-both-read-old-flip-read-new-drop-old; partitioning a hot table via `pg_partman` reattach).
- **Drizzle Kit emit hook**: a custom post-emit script wraps every generated migration in the lock-timeout boilerplate and runs Squawk before checking the file in.
- **`scripts/migrate-prod.ts`**: the only entry point that touches prod, gated by an interactive confirmation, requires the operator to paste the Squawk report URL.

#### 2.11 Query performance budget in CI (E-09)

Slow queries are caught before they reach prod.

- **Hot-query inventory** in `packages/db/perf.queries.ts` — a static list of queries with their max-allowed plan cost, e.g.:
  - `getAvailability(providerId, range)` ≤ 25 ms p95.
  - `searchProjects(embedding)` ≤ 80 ms p95 with HNSW.
  - `recomputeLeadScore(leadId)` ≤ 15 ms p95.
  - `getProjectsForGrid()` ≤ 20 ms p95.
- **CI job** (`db-perf.yml`) runs each hot query against the shadow DB, captures `EXPLAIN (ANALYZE, BUFFERS, FORMAT JSON)`, parses the actual time, and asserts against the budget. The plan JSON is uploaded as a CI artifact for trend analysis.
- **Trend dashboard**: a tiny Next.js page at `/admin/reports/db-perf` reads the historical artifacts via the GitHub API and graphs p95 plan time over the last 30 PRs.
- **Auto-`EXPLAIN ANALYZE` in dev**: a Drizzle middleware logs the plan for any query that exceeds 100 ms in `NODE_ENV=development`. Output goes to `console.warn` with a one-click "open in pgAdmin" link.

**Acceptance criteria for Phase 2**

- [ ] `pnpm db:migrate` runs cleanly on a fresh Neon branch.
- [ ] `pnpm db:seed` populates demo data.
- [ ] Inserting two overlapping bookings via raw SQL fails with the exclusion error.
- [ ] Payload `/admin` shows all collections and renders rich text editors for `summary` and `caseStudy`.
- [ ] Drizzle-generated TypeScript types are imported in `apps/web/lib/queries.ts`.
- [ ] The HNSW index on `project_embeddings.embedding` exists (verify via `\d project_embeddings`).
- [ ] `pg_partman` partitions exist on `activities`, `booking_events`, `audit_requests`, `chat_messages`, `email_messages` (verify via `\d+`).
- [ ] Shadow-DB CI job replays 1 M-row seed and stays under 30 s for every migration.
- [ ] Squawk passes on every existing migration; intentional rewrite migrations carry the explicit `squawk-ignore` flag with linked runbook.
- [ ] Hot-query budget CI job is green; budget JSON is committed for the launch baseline.
- [ ] `conversion-intelligence.ts` tables migrate cleanly, including `performance_deltas`, `interaction_events`, `dojo_pulse_scores`, `revenue_models`, `lead_intelligence`, `snapshot_health_checks`, and `phase_scope_budgets`.
- [ ] `bookings.status = 'holding'` and `hold_expires_at` participate in the exclusion constraint and have an expiring-holds index.
- [ ] DSAR fixture export/delete covers all CIE tables that store `leadId`, `sessionId`, or email-derived identifiers.

---

### PHASE 3 — Design System, shadcn/ui v2, Tailwind 4 & Motion Foundation

**Goal:** Brand identity is locked. `packages/ui` exports every primitive needed for the rest of the project. Hero, footer, and one demo "kitchen sink" page exist with motion/scroll behavior tuned.

#### 3.1 Brand foundations

- **Color palette** (CSS-first, Tailwind 4 `@theme`):
  - `--color-bg`: `#FAFAF7` (off-white tatami)
  - `--color-fg`: `#0E0E10` (near-black ink)
  - `--color-muted`: `#5A5A60`
  - `--color-accent`: `#1A57FF` (the calendar's blue — matches reference image)
  - `--color-accent-soft`: `#E5EDFF` (the calendar circle background)
  - `--color-oxblood`: `#7A1F2B` (rare, for "danger / hot lead" CTA accents)
  - `--color-border`: `#E5E5E2`
- **Typography**:
  - Display: **Söhne Breit** (or **Cabinet Grotesk** as a free alternative).
  - Body: **Inter** variable (subset to Latin).
  - Mono: **JetBrains Mono** variable.
  - Self-host all three via `next/font/local` (no Google Fonts CDN — privacy + perf).
- **Spacing**: 4px base, with custom Tailwind values for hero scales.
- **Radius**: `0px`, `8px`, `16px`, `9999px` (the calendar circles).
- **Shadows**: minimal — one `shadow-soft` and one `shadow-overlay` for modals.
- **Motion language**: Lenis-driven smooth scroll; GSAP ScrollTrigger pinned sections; Motion for component micro-interactions; default ease `[0.22, 1, 0.36, 1]`.

Document all of this in `packages/ui/README.md` plus a Storybook (`pnpm dlx storybook@latest init` inside `packages/ui`) for visual testing.

#### 3.2 shadcn/ui v2 fork

- Install: `pnpm dlx shadcn-ui@latest init`.
- Choose the `cli.config.json` aliases that point into `packages/ui/primitives`.
- Add: `button`, `input`, `textarea`, `select`, `switch`, `checkbox`, `dialog`, `drawer`, `dropdown-menu`, `popover`, `tooltip`, `tabs`, `toast` (sonner-backed), `separator`, `card`, `badge`, `avatar`, `skeleton`, `progress`, `accordion`, `command` (cmdk-backed), `breadcrumb`, `pagination`, `table`, `form` (RHF + Zod), `calendar` (we'll fork heavily for our needs), `date-picker`.
- **Re-export everything from `packages/ui/index.ts`**.

#### 3.3 Aceternity / Magic UI primitives

Add (forked + tweaked into `packages/ui/motion`):
- `AnimatedBeam`, `Sparkles`, `BackgroundBeams`, `Spotlight`, `3DCard`, `HoverEffect`, `MagicButton`, `MarqueeBeam`, `MovingBorder`, `WordRotate`, `TextReveal`, `Globe`.
- Add a custom `FluidGlassShader` background using a single fragment shader (R3F `shaderMaterial`).

#### 3.4 Custom layout primitives

In `packages/ui/layout`:
- `<Container>` — max-width responsive container with consistent gutters.
- `<Section>` — `padding-block: clamp(80px, 12vw, 160px)`.
- `<HeroFrame>` — full-viewport with subtle shader background.
- `<Stat>` — animated counter (Motion `useInView` + `useMotionValue`).
- `<NicheBadge>` — pill chip for BJJ/MMA/etc.
- `<TechChip>` — icon + label, used in tech-stack rows.
- `<MetricCard>` — Lighthouse-style score card (4 values: Perf / A11y / BP / SEO).

#### 3.5 Header / footer

`apps/web/components/layout/site-header.tsx`:
- Sticky, blurred backdrop, hides on scroll-down, reveals on scroll-up.
- Nav: Work, Services, Process, Journal, About, **Book a Call** (primary CTA — opens `/book/founder/discovery-call`).
- Cmd+K trigger button on the right.

`apps/web/components/layout/site-footer.tsx`:
- 5-column footer with niche-service links, location pages, legal, social.
- Newsletter form (server action → CRM `leads` with `source = 'footer-newsletter'`).

#### 3.6 Lenis + GSAP integration

`apps/web/components/scroll/lenis-provider.tsx` initializes Lenis once, exposes a `useLenis()` hook, and bridges to GSAP:

```tsx
useEffect(() => {
  const lenis = new Lenis({ duration: 1.1, easing: (t) => Math.min(1, 1.001 - 2 ** (-10 * t)) });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
  return () => lenis.destroy();
}, []);
```

Page transitions: `view-transitions` API for instant cross-page transitions; Motion layout animations for shared element transitions on project cards.

#### 3.7 Theme provider

- `next-themes` for system / light / dark. Default = light (martial arts brands skew premium-light, not dark).
- Tokens defined as `--color-…` CSS variables; `:root` and `[data-theme=dark]` switch them.

#### 3.8 Storybook + visual regression

- Stories for every primitive.
- Playwright + `@playwright/test` snapshot mode for visual regression on critical components: `Button`, `BookingCalendar`, `Comparator`, `MetricCard`. Runs in CI on PRs; baseline images checked in.

#### 3.9 Conversion-intelligence UI primitives (CIE-02, CIE-07, CIE-13, CIE-14, CIE-15, CIE-18, CIE-23, CIE-26)

The design system includes the UI parts required by the conversion-intelligence spine so later phases assemble features instead of inventing one-off widgets.

- `<ProofDeltaCard>`: metric label, before/after values, delta badge, confidence tooltip; supports Lighthouse, Core Web Vitals, click-depth, form-friction, and revenue projections.
- `<ComparatorOverlayToggle>`: icon segmented control for Design / Conversion / Saliency / Annotations / Guided Demo; renders compactly on mobile.
- `<HeatmapCanvas>`: transparent canvas/SVG layer above an iframe with stable dimensions and `pointer-events` discipline.
- `<GuidedMomentRail>`: compact rail of highlight moments with play/pause controls; never uses video.
- `<DojoPulseGauge>`: branded 0-100 health score with component breakdown popover.
- `<LeadBeltBadge>`: White/Blue/Purple/Brown/Black belt stage icon for CRM cards, with reduced-motion-safe promotion animation.
- `<RevenueLeakCalculator>`: small form + result component for `/audit`; values feed CRM fields.
- `<PainPointWidget>`: optional Makiwara Board panel; non-modal, keyboard accessible, and privacy-copy aware.
- `<ProgressiveDisclosureSlot>`: reserved UI slot for CIE-23 threshold-driven hints, banners, and exit-intent modal.

**Acceptance criteria for Phase 3**

- [ ] `packages/ui/index.ts` exports ~60 named components.
- [ ] Storybook builds and shows every primitive.
- [ ] `apps/web/app/(marketing)/page.tsx` renders a hero, a stats row, and a footer using only `@cc/ui` imports.
- [ ] Lighthouse on `/` (empty marketing home) ≥ 95 on all four categories.
- [ ] Lenis smooth scroll behaves correctly on mouse wheel and trackpad; nothing janky in Safari iOS.
- [ ] Visual regression baselines committed.
- [ ] Storybook includes CIE primitives with desktop/mobile and reduced-motion states.
- [ ] Heatmap/saliency overlay primitives do not intercept iframe clicks while disabled and pass axe checks when enabled.

---

### PHASE 4 — The Custom Booking System (Combat Calendar)

**Goal:** Pixel-perfect booking flow that matches the reference image. End-to-end: visitor lands on `/book/founder/discovery-call`, sees the month-view circular calendar, picks a date, picks a time, fills the form, submits, receives a confirmation email with `.ics`, and admin sees the new booking in the Payload admin. Concurrent attempts to book the same slot result in exactly one win.

#### 4.1 Headless engine — `packages/booking-core`

Pure TypeScript, no React, no DB. Inputs: rules + overrides + bookings + viewer tz + range. Outputs: structured slot objects.

```ts
export type Slot = {
  startUtc: string;            // ISO-8601 UTC
  endUtc: string;
  startLocal: string;          // ISO-8601 in viewerTimezone
  endLocal: string;
  isAvailable: boolean;
  reason?: 'past' | 'min_notice' | 'max_future' | 'override_closed' | 'booked' | 'buffer';
};

export function generateSlots(input: {
  rules: AvailabilityRule[];
  overrides: AvailabilityOverride[];
  bookings: Pick<Booking, 'startTs' | 'endTs' | 'status'>[];
  eventType: EventType;
  viewerTimezone: string;
  range: { fromUtc: string; toUtc: string };
}): Slot[];
```

Algorithm (correctness > cleverness):

1. For each day in `range`, project to provider timezone using `Temporal.ZonedDateTime`.
2. Apply rules for that day-of-week, intersect with `valid_from / valid_until`.
3. Subdivide into `durationMinutes` slots.
4. Apply overrides: subtract `closed`, add `open`.
5. Subtract booked intervals + their buffers.
6. Drop slots in the past or earlier than `min_notice_minutes`.
7. Drop slots beyond `max_future_days`.
8. Project each slot back into UTC and into `viewerTimezone` for display.

DST handling:
- Ambiguous times (fall back) → choose the earliest offset.
- Invalid times (spring forward) → skip.

Test coverage: 50+ Vitest unit tests covering DST transitions in three zones (LA, Berlin, Auckland), buffers, overlapping overrides, exact boundary conditions.

#### 4.2 The custom calendar UI — pixel-faithful to reference

`packages/ui/booking/CombatCalendar.tsx` renders a month view that **matches the reference image exactly**:

- **Grid**: 7 columns × 5–6 rows.
- **Header**: month name (e.g., "March 2026") centered, chevron arrows left/right.
- **Day-of-week labels**: `MON TUE WED THU FRI SAT SUN`, uppercase, tracking-wide, slate-500 12px.
- **Date cells**: 40px circular buttons with `--color-accent-soft` background, `--color-accent` text, font-weight 500, 14px.
- **Today**: a 4px dot below the number.
- **Selected**: slightly darker `--color-accent-soft` + ring.
- **Disabled (past, fully-booked, beyond max-future)**: `opacity-30`, `cursor-not-allowed`, no background.
- **Hover**: slight scale (1.04) on Motion.
- **Focus**: 2px ring `--color-accent`, no outline removal.
- Footer: `Time zone` label + globe icon + "Central European Time (10:54)" — populated from `Intl.DateTimeFormat().resolvedOptions().timeZone`. Editable via Popover + searchable IANA tz list.

Then below the calendar (or to the right on desktop): the **time-slot column**:
- Vertical scroll list of available times for the selected date.
- Each slot is a button "10:00–10:30", `--color-accent-soft` background, `--color-accent` text, full-width, 12px vertical padding.
- Selecting a slot reveals the form modal (or expands inline on desktop).

Composability: the `CombatCalendar` accepts `providerSlug`, `eventTypeSlug`, `viewerTimezone` props. Internally:
- Fetches availability via `GET /api/bookings/availability?providerSlug=…&eventTypeSlug=…&from=…&to=…&viewerTz=…`.
- Subscribes via SSE to `availabilityChanged`.
- Re-renders when slots change.

Mobile: bottom drawer (vaul) with the calendar; tapping a date scrolls to slot list.

Accessibility: roving tab index for date grid (Arrow keys move; Enter selects); ARIA `role="grid"`, `role="row"`, `role="gridcell"`. Each slot button has `aria-label="Tuesday, March 24, 10:00 to 10:30 Central European Time, available"`.

#### 4.3 Server endpoints

`apps/web/app/api/bookings/availability/route.ts`:
- Validates query params with Zod.
- Reads rules/overrides/bookings via Drizzle (or Payload Local API).
- Calls `generateSlots`.
- Returns JSON `{ slots: Slot[] }` with `Cache-Control: private, max-age=10` (so SSE updates are still authoritative).

`apps/web/app/api/bookings/route.ts` (POST = create):
- Server Action wrapper. Validates the form Zod schema.
- Verifies Turnstile token.
- Transactional INSERT inside a Drizzle transaction.
- If exclusion error: return 409 `{ error: 'slot_taken' }`.
- On success: enqueue confirmation email via QStash (Resend), enqueue 24h + 1h reminders, write `booking_events`, write `activities` row in CRM, publish Redis `availabilityChanged` event.

`apps/web/app/api/bookings/[id]/cancel/route.ts`:
- Token-gated. Verify HMAC signature. Mark `status = 'cancelled'`. Audit row. Send "your meeting was cancelled" email. Refund / open the slot for others.

`apps/web/app/api/bookings/[id]/reschedule/route.ts`:
- Token-gated. Same flow but updates `start_ts`/`end_ts` with optimistic version check + exclusion-constraint retry.

`apps/web/app/api/bookings/stream/route.ts`:
- SSE handler. Reads from Upstash Redis Pub/Sub channel `bookings:provider:{id}`. Pings every 25s to keep connections alive.

#### 4.4 .ics generation

`packages/booking-core/ics.ts`:
- Generates a VCALENDAR/VEVENT with `DTSTART`/`DTEND` in UTC, `TZID` block, `SUMMARY`, `DESCRIPTION`, `LOCATION`, `ORGANIZER`, `ATTENDEE`, `UID` = booking ID, `URL` = our case page or call link.
- Attached to the Resend confirmation email.
- Inline `Add to Google / Outlook / Apple` deep links also rendered in the email body.

#### 4.5 Booking management surfaces

- **Public booking detail**: `/booking/[token]` — view your booking, change time, cancel.
- **Admin view**: a Payload admin custom page `/admin/calendar` showing a week-view of all bookings, drag-to-reschedule (with optimistic + 409 retry), color-coded by event type.
- **Notifications inbox**: failed reminders (queue dead-letter) surface as an admin task list.

#### 4.6 Buffer/blackout admin

Custom Payload admin pages (built as React inside `payload.config.ts → admin.components.afterDashboard`):
- `availability-rules`: weekly grid editor (drag to define hours per day-of-week), with `valid_from / valid_until`.
- `availability-overrides`: list + create UI for one-off blackouts ("I'm at IBJJF Pans Mar 12–18 — block the entire week") and one-off openings.

#### 4.7 Performance & caching

- Availability response is cached in Upstash Redis with key `avail:{providerId}:{eventTypeId}:{rangeHash}:{viewerTz}` for 60 seconds.
- Cache invalidated on: new booking, rule change, override change.
- Eviction: `redis.del(matchPattern)` on the Pub/Sub channel.

#### 4.8 Group bookings, recurring bookings, waitlists (E-10)

Combat Calendar is not just a 1-on-1 sales tool — it underwrites every academy-side booking flow we will eventually offer. The data model and engine support three booking shapes from day one.

- **`event_types.kind` enum**: `'one_on_one' | 'group' | 'recurring_series'`.
- **Group bookings** (e.g., "Saturday Open Mat — 12 spots"):
  - `event_types.maxAttendees: int`.
  - `bookings` gains `attendees: jsonb` (array of `{name,email,phone,timezone,checkedIn?}`) — the exclusion constraint stays unchanged because the row is still one slot, but the attendee count is enforced in a Drizzle transaction:
    ```sql
    -- inside booking creation tx
    SELECT jsonb_array_length(attendees) AS count
    FROM bookings WHERE id = :id FOR UPDATE;
    ```
  - UI: when a slot has remaining capacity, the calendar shows "5/12 spots left" instead of disabling.
  - One row per group session keeps reporting clean; per-attendee rows live in a `booking_attendees` child table when individual cancellation matters.
- **Recurring bookings** (e.g., "Weekly Private Lesson — every Tuesday 6 pm for 10 weeks"):
  - `recurring_series` table with `rrule TEXT NOT NULL` (RFC 5545 RRULE string) + `seriesId` foreign key on `bookings`.
  - On series creation we **pre-materialize** every occurrence as an individual `bookings` row inside one transaction; if any one slot conflicts, the whole series rolls back and the UI shows the offending date.
  - Cancelling a single occurrence vs. the whole series is a UX toggle that flips a `cancelScope: 'occurrence' | 'series'` field on the cancel endpoint.
  - Reschedule of a series propagates to all future occurrences with the same conflict-rollback semantics.
- **Waitlists**:
  - `waitlist_entries` table: `eventTypeId, customerEmail, customerName, customerPhone, preferredWindow, position, createdAt, notifiedAt`.
  - When a slot becomes available (cancellation, override-open, capacity expansion), a Postgres `LISTEN/NOTIFY` channel fires; a BullMQ worker pulls the top of the waitlist and sends a "claim within 15 minutes" tokenized link via Resend.
  - If unclaimed in 15 minutes, the token expires and the worker tries the next entry.
  - Admin view: a sortable list with "promote", "remove", and "convert to booking" actions.
- **`packages/booking-core` extensions**: `generateRecurringOccurrences(rrule, eventType, range)`, `claimWaitlistEntry(token)`, `splitGroupBooking(bookingId, attendees)`.
- **Vitest coverage**: 30+ new unit tests covering every interaction (group with no waitlist, group with waitlist, series cancel-occurrence, series cancel-all, reschedule of mid-series with rolling conflict).

#### 4.9 Multi-month / week / agenda views (E-11)

The reference image is the default month view. Real-world dojo scheduling needs three additional projections.

- **`<CombatCalendar view="month|week|agenda|multi-month" />`** prop drives the layout.
- **Month view (default, matches the reference)**: unchanged from §4.2.
- **Week view**: 7 columns × 12 rows (hourly, 6 am–6 pm or configurable), drag-to-create overrides for admin, click-to-pick for visitor. Time-grid cells render a CSS-grid overlay of bookings with color-coded event types.
- **Agenda view**: a vertical scroll list of upcoming bookings/availability for the selected date range, prioritized for screen-reader and low-vision users (it's a flat ordered list, no 2D grid).
- **Multi-month view**: 3 stacked months side-by-side on desktop, 1 stacked month per row on mobile — useful for "find me any opening in the next 90 days" UX. Used as the default for the public audit-call CTA on `/audit/[id]`.
- **View switcher**: segmented control top-right of the calendar; remembered per visitor in `localStorage`. Keyboard shortcut `1/2/3/4` switches views.
- **Print stylesheet**: `@media print` collapses to agenda view so academy owners can print a week of classes for the whiteboard.
- **Headless engine reuse**: `generateSlots()` returns the same slot array; only the renderer changes — no double maintenance.
- **Accessibility for non-month views**: every projection adheres to WAI-ARIA Authoring Practices for the corresponding pattern (grid, list, table). axe-core CI tests run against every view.

#### 4.10 Stripe payments integration (E-12)

Some flows are paid (premium audits, deposits to hold a slot, recurring retainer billing). Stripe is the only allowed payment processor.

- **Why Stripe**: best-in-class APIs, Stripe Tax for SoCal/SD compliance, Stripe Checkout for PCI scope minimization, Strong Customer Authentication for EU traffic, no other vendor matches this combo.
- **Schema additions** (`packages/db/schema/payments.ts`):
  - `prices` (Stripe price ID, currency, amount, type: one_time | recurring, interval).
  - `payments` (id, leadId, bookingId?, amount, currency, status: pending | succeeded | failed | refunded, stripeChargeId, stripeIntentId, capturedAt).
  - `subscriptions` (id, leadId, stripeSubscriptionId, status, currentPeriodEnd) — for retainer billing post-launch.
  - `invoices` (mirrored Stripe invoice metadata for CRM dashboards).
- **Flows**:
  - **Paid audit**: `/audit?tier=pro` flow — Stripe Checkout for $49 → on success webhook, the audit is queued with priority `high` and returns within 2 minutes; lead score auto-jumps +30.
  - **Deposit-to-hold a slot**: `event_types.depositCents > 0` first creates the same 90-second `holding` row from CIE-20, then redirects to Stripe Checkout. When Checkout starts, the row moves to `pending` for up to 10 minutes; webhook confirmation moves it to `confirmed`. Failed/timed-out intents auto-release the slot via a 10-minute QStash deferred job. The exclusion constraint is `WHERE status IN ('confirmed','pending','holding')` so every paid or unpaid hold blocks double-booking.
  - **Retainer subscriptions** (post-launch growth feature): monthly retainer billed via Stripe; auto-applies a `RETAINER` lead status and unlocks priority audit tier.
- **Webhook**: `/api/webhooks/stripe` verifies `Stripe-Signature` header (HMAC), processes in idempotent `Stripe-Event-Id` keyed dedupe (Postgres `processed_events` table). Worker pattern: write the event, ack 200 immediately, process async via QStash to keep webhook latency < 200 ms.
- **Stripe Customer Portal** is exposed at `/billing` for any lead with a Stripe customer ID — manage cards, view invoices, cancel subscriptions, no custom UI needed.
- **Test mode**: every dev / preview env uses Stripe test keys; Cypress / Playwright E2E tests exercise the full Checkout flow with Stripe's test cards.
- **PCI**: by using Stripe Checkout (hosted) we are SAQ A — never touch card data. Documented in `docs/compliance/pci.md`.
- **Regional pricing**: Stripe Tax handles California sales tax on the audit fee automatically; currency localization via `Intl.NumberFormat` keyed on lead.country.
- **Refunds**: a custom Combat CRM admin action that calls `stripe.refunds.create()` and writes a `refund_events` audit row.

#### 4.11 TTL soft-holds on booking slots (CIE-20)

The exclusion constraint remains the hard truth, but the UX moves conflict detection earlier so a visitor does not fill a form for a slot another browser has already chosen.

- **Status model**: `bookings.status` includes `holding`; `hold_expires_at` is required when status is `holding`.
- **Hold creation**:
  - When a visitor clicks a time slot, a Server Action `holdBookingSlot({ providerId, eventTypeId, startTs, endTs, viewerTimezone })` inserts a `holding` row with a 90-second TTL and a single-use `publicToken`.
  - The existing GIST exclusion constraint includes `holding`, so a second visitor cannot hold or book the same slot.
  - On exclusion failure, the UI immediately removes the slot and shows "That time was just selected. Pick another opening."
- **Realtime propagation**:
  - Hold creation publishes `availabilityChanged` over Redis/SSE.
  - Other browsers hide the slot in <1 s rather than letting users reach a 409 after form submit.
- **Conversion to confirmed**:
  - The form submit updates the existing `holding` row to `confirmed`; it does not insert a second row.
  - If Stripe deposit is required (E-12), the row moves `holding → pending → confirmed`, with `pending` still blocking overlap.
- **Expiry sweeper**:
  - Cloudflare Cron runs every 30 s and marks expired `holding` rows as `cancelled` with event type `hold_expired`.
  - The sweeper also publishes `availabilityChanged` so released slots reappear.
- **Security**:
  - Hold tokens are HMAC-signed, bound to IP hash + user agent hash, and expire with the hold.
  - Holds are rate-limited to 5/IP/10 min to prevent inventory griefing.
- **Tests**:
  - Vitest covers expiry math and status transitions.
  - k6 covers 500 simultaneous hold attempts; exactly one `holding` row exists until expiry.
  - Playwright covers two-browser UX: the second tab sees the slot disappear without submitting the form.

**Acceptance criteria for Phase 4**

- [ ] `/book/founder/discovery-call` renders a calendar visually identical to `calendar.png`.
- [ ] Picking a date reveals available 30-min slots in the viewer's local timezone.
- [ ] Booking a slot from two browsers concurrently → first browser creates a 90-second `holding` row; second browser sees the slot disappear via SSE before form submit. If a true race still reaches submit, the 409 fallback remains friendly.
- [ ] Confirmation email arrives via Resend with a working `.ics` attachment.
- [ ] 24h + 1h reminders are enqueued (verify via QStash dashboard).
- [ ] SSE pushes `availabilityChanged` to a second open browser tab in <1s.
- [ ] Admin can drag-reschedule a booking; conflict surfaces a toast.
- [ ] DST transition tests (LA, Berlin, Auckland) pass in Vitest.
- [ ] Lighthouse on `/book/...` ≥ 95.
- [ ] A 12-spot group booking accepts up to 12 attendees and rejects the 13th with a clear error.
- [ ] A 10-week recurring series rolls back atomically when occurrence #6 conflicts with a pre-existing booking.
- [ ] Waitlist promotion sends a tokenized "claim within 15 min" email; an unclaimed token releases the slot back to general availability.
- [ ] Calendar week / agenda / multi-month views render correctly and pass axe-core checks.
- [ ] Stripe Checkout deposit flow holds a `pending` slot for ≤ 10 minutes; on success the slot becomes `confirmed`, on timeout it auto-releases.
- [ ] Stripe webhook signature verification fails closed for forged signatures.
- [ ] Expired `holding` rows are swept within 30 s and their slots reappear across open browsers.

---

### PHASE 5 — The Custom CRM (Combat CRM)

**Goal:** A complete sales CRM living inside the Payload admin. No HubSpot, no Pipedrive. Capture leads, track activities, run a kanban pipeline, send templated emails (Resend), optionally SMS, score leads in real time, push high-score alerts.

#### 5.1 Lead capture endpoints

Server Actions:
- `submitLead({ source, ...formData })` — used by hero CTA, footer newsletter, audit page, exit-intent modal, contact page.
- Validates with Zod, verifies Turnstile, rate-limits per IP (3/hr).
- INSERT into `leads`, INSERT activity row `form_submit`, recompute score, push to admin via SSE, fire instant Resend email to owner.

#### 5.2 Lead scoring — `packages/crm-core/scoring.ts`

```ts
const RULES: ScoreRule[] = [
  { event: 'form_submit', points: 20 },
  { event: 'audit_started', points: 25 },
  { event: 'current_site_provided', points: 15 },
  { event: 'niche_selected', points: 10 },
  { event: 'case_study_view', points: 5, max: 30 },     // up to +30 across multiple
  { event: 'comparator_dragged', points: 5 },
  { event: 'session_over_5min', points: 10 },
  { event: 'call_booked', points: 50, flag: 'hot' },
  { event: 'in_socal', points: 15 },
  { event: 'monthly_revenue_5k_plus', points: 10 },
];

export function recomputeScore(activities: Activity[]): { score: number; isHot: boolean }
```

Re-runs on every activity insert. If the new score crosses the `hot` threshold (≥60), enqueue an SMS to the owner (Phase 5.5) and an email "Hot lead just became hot."

#### 5.3 Pipeline kanban

Custom Payload admin page `/admin/pipeline`:
- Columns = `pipeline_stages` for the active pipeline.
- Cards = `deals` joined to `leads`, drag/drop with `@dnd-kit/core`.
- Optimistic update; server action persists; on failure, revert + toast.
- Each card shows: lead avatar (initials), name, score, niche badge, last activity timestamp, deal amount.

#### 5.4 Activity timeline

`/admin/leads/[id]` page renders:
- Lead profile (name, email, phone, current site, niche, score, status).
- Activity feed (reverse chronological): `comparator_dragged on /work/acme-bjj` → `audit_started` → `audit_completed` → `email_sent` → `email_opened` → `call_booked`.
- Quick actions: send email (opens email composer), send SMS, add note, change stage, schedule task.

#### 5.5 Email composer

Server-side `EmailComposer` React component inside the Payload admin:
- React Hook Form, Zod-validated.
- Choose a template from `email_templates` collection or compose freehand (Tiptap rich text).
- Templates use react-email components; render to HTML on the server.
- Tracks opens (1px pixel from `/api/email/track-open?id=…`) and clicks (UTM-rewritten links).
- Threading: replies (via Resend inbound webhook) attach to the same `email_thread` row.

#### 5.6 SMS layer (optional, but a stack pillar)

Two paths in priority order:
1. **Cloudflare Worker bridge** to a SIP/SMS provider that we own (e.g., self-hosted Asterisk + a SIP trunk). Worker exposes `POST /sms/send` with HMAC.
2. **Self-hosted Gammu/Kannel** running on a Raspberry Pi or a cheap VPS with a USB GSM modem, exposed over a Tailscale-secured HTTP endpoint.

Either way, the CRM calls a single function `sendSms({ to, body })` that abstracts the backend. SMS messages flow into `sms_threads` / `sms_messages`.

If no SMS infra is ready at launch, ship Phase 5 without SMS and feature-flag it on later.

#### 5.7 Reports dashboard

Custom Payload admin page `/admin/reports`:
- Tremor `<AreaChart>` of leads/day over 90 days.
- Tremor `<BarList>` of leads by source.
- Tremor `<DonutChart>` of leads by niche.
- Funnel: `landing → comparator → CTA → form → call_booked`.
- Conversion rate per source.
- All data read directly from Postgres via Drizzle (no PostHog roundtrip — fastest).

#### 5.8 Email templates

Pre-built react-email templates (in `apps/web/emails/`):
- `BookingConfirmation` — subject "Your Combat Conversions audit call is confirmed for {date}".
- `BookingReminder24h`, `BookingReminder1h`.
- `BookingCancelled`, `BookingRescheduled`.
- `AuditReady` — "Your AI audit for {url} is ready. Score: {scoreSummary}/100".
- `LeadAutoresponder` — instant ack with calendar link.
- `LeadFollowupDay3`, `LeadFollowupDay7`, `LeadFollowupDay14`.
- `HotLeadInternalAlert` — sent to the owner.
- All templates load brand fonts, render in dark/light, include unsubscribe link.

#### 5.9 Ownership rules

- All leads default to owner = founder.
- Future-proofing: if a second team member is added, leads are round-robin assigned via a Payload hook.

#### 5.10 Visual email-sequence builder (E-19)

The CRM ships with a no-code email automation surface that owns the same automations HubSpot would, without HubSpot.

- **Schema** (`packages/db/schema/sequences.ts`):
  - `sequences` (id, name, description, isActive, ownerId).
  - `sequence_nodes` (id, sequenceId, kind: trigger | wait | condition | action | branch, config jsonb, position {x,y}).
  - `sequence_edges` (fromNodeId, toNodeId, branchLabel? — `'yes' | 'no' | 'default'`).
  - `sequence_runs` (id, sequenceId, leadId, currentNodeId, status: running | paused | completed | errored, startedAt, lastStepAt).
- **Builder UI** (`/admin/sequences/[id]`):
  - Built on **React Flow** (`@xyflow/react`) — drag from a node palette into a canvas, connect with edges.
  - **Trigger nodes**: `lead.created`, `lead.scored.hot`, `audit.completed`, `booking.confirmed`, `booking.cancelled`, `email.opened`, `email.clicked`, `tag.added`, `manual.enroll`.
  - **Wait nodes**: fixed delay (`5d`, `2h`), wait until weekday/time, wait until business hours.
  - **Condition nodes**: lead score ≥ X, niche = Y, email opened in last N days, has booking, has paid audit, custom Drizzle query (admin-only).
  - **Action nodes**: send email (template picker + variable preview), send SMS, create task, change status, add note, push activity, webhook out, AI compose ("Draft a follow-up referencing their audit's top issue" — pre-populates the email node).
  - **Branch nodes** for A/B test forks (50/50 random) and decision forks.
- **Runtime**: a BullMQ worker (`apps/web/lib/sequences/runtime.ts`) walks the graph for each `sequence_run`, scheduling future steps via QStash delayed jobs. Idempotent — every step writes a `sequence_step_logs` row keyed by `(runId, nodeId, attempt)`.
- **Live preview**: a "Test as lead" mode that walks a fake lead through the sequence in seconds (real wait nodes collapse to 0), showing every email rendered to the screen — never actually sent.
- **Templates seeded at launch**:
  - "BJJ academy 14-day trial nurture" — 6 emails over 14 days.
  - "Audit-completed → discovery call" — 3 emails + 1 SMS over 7 days.
  - "Hot lead scored ≥60" — 1 SMS to owner + 1 email to lead within 5 minutes.
  - "Booking no-show recovery" — 1 email + 1 SMS within 1 hour of missed slot.
- **Analytics tab** per sequence: completion rate, drop-off heatmap on the graph (each node colored by the % of runs that exit there), conversion attribution.
- **Pause/resume globally** is one click — useful when you go on vacation or push a holiday freeze.

#### 5.11 AI next-best-action engine (E-20)

Every lead detail page surfaces a single, AI-suggested action ranked above all manual actions.

- **`packages/ai/next-best-action.ts`** exposes `suggestNextAction(leadId): Promise<Suggestion>`:
  ```ts
  type Suggestion = {
    action: 'send_email' | 'send_sms' | 'enroll_in_sequence' | 'book_call' | 'send_audit_link' | 'wait' | 'mark_lost';
    reason: string;             // human-readable, 1-2 sentences
    confidence: number;         // 0..1
    payload: Record<string, unknown>; // pre-filled email body, suggested template, etc.
    citations: { activityId: string; quote: string }[];
  };
  ```
- **Pipeline**:
  1. Pull last 90 days of `activities`, last 5 emails, last 3 SMS, current lead score and stage from Postgres (read replica, §2.8).
  2. Pull two RAG chunks: "playbook for this stage" + "example successful conversion of a similar lead" (semantic search via pgvector against past closed-won lead histories).
  3. Send the bundle to Claude Sonnet 4.6 with a structured-output schema (`streamObject`).
  4. Cache the suggestion in Redis for 30 minutes keyed by `leadId + lastActivityId` so refreshing the admin doesn't re-spend tokens.
- **UI** (`/admin/leads/[id]`):
  - A pinned "Next best action" card at the top, with the suggestion, reason, confidence bar, and three buttons: **Do it** (executes with one click — pre-populated form), **Edit first** (opens the email composer with the draft loaded), **Dismiss** (records `dismissed` reason for prompt-eval feedback).
- **Feedback loop**: every "Do it" / "Edit first" / "Dismiss" decision is appended to a `nba_feedback` table; weekly the dataset is exported and used to refine the prompt and pick a champion model (E-05 prompt eval framework consumes this).
- **Cost ceiling**: at 1 suggestion per lead view (with 30 min cache), a busy founder triggers ~50 suggestions/day = ~$0.10/day. Hard cap via Upstash Ratelimit at 200 suggestions / day / user.
- **Confidentiality guardrail**: the system prompt instructs the model to **never** produce text that could be misread as a binding offer; the output filter blocks responses containing pricing claims not in the knowledge base (same guardrail as the public chatbot).

#### 5.12 AI email-thread summarization (E-21)

Long email threads with prospects become readable in 3 seconds.

- **Trigger**: any `email_thread` with ≥ 4 messages or > 800 words gets a "Summarize" button at the top.
- **Pipeline** (`packages/ai/thread-summary.ts`):
  1. Concatenate messages in chronological order with sender + date prefixes.
  2. Send to **Claude Haiku 4.5** with a fixed schema:
     ```ts
     type ThreadSummary = {
       tldr: string;                          // 2 sentences
       openQuestions: string[];               // questions the lead is waiting for an answer to
       commitments: { who: 'us' | 'them'; what: string; due?: string }[];
       sentiment: 'hot' | 'warm' | 'cooling' | 'cold';
       suggestedReply: string;                // a draft to one-click into the composer
     };
     ```
  3. Cache the summary on `email_threads.aiSummary` (jsonb) keyed by the latest `messageId`. Re-generate when a new message lands.
- **UI**: collapsible card at the top of the thread view showing TL;DR + sentiment chip + open questions list. The "Suggested reply" appears as a quote-block under the composer, one click to insert.
- **Cost**: Haiku is ~$0.001 per thread summary; capped at 500/day via Upstash Ratelimit.
- **Privacy**: only threads attached to leads we own are summarized; if a lead has an active DSAR delete-pending flag (E-30), summarization is skipped.

#### 5.13 Conversion intelligence CRM layer (CIE-10, CIE-15, CIE-17, CIE-23, CIE-28)

Combat CRM is not just a database of leads. It becomes the internal command center for interpreting behavior and deciding what to do next.

- **Autonomous Lead Intelligence Layer (CIE-10)**:
  - Triggered on lead creation, nightly refresh, manual "Refresh intelligence", and 2 hours before any booked discovery call.
  - Worker visits the academy website, detects tech stack, CMS, performance posture, booking friction, missing funnels, local SEO maturity, class schedule clarity, and likely parent/student audience.
  - Stores `lead_intelligence`: sophistication level, likely pain points, likely budget range, urgency score, objection predictions, and a proposal scaffold.
  - Feeds E-20 next-best-action so the AI recommendation has real research rather than only CRM activities.
- **Belt System Lead Qualification (CIE-15)**:
  - Numeric score remains canonical; belt is the human-readable projection.
  - White Belt `<20`: educational drip.
  - Blue Belt `20-39`: case-study sequence.
  - Purple Belt `40-59`: offer a 15-minute audit review.
  - Brown Belt `60-79`: hot-lead alert and personal reach-out.
  - Black Belt `80+`: proposal/closed-won priority lane.
  - Every promotion writes `lead_belt_promotions` and an `activities` row; the UI uses `<LeadBeltBadge>`.
- **Kata Replay AI-Annotated Session Recordings (CIE-17)**:
  - Runs after E-14 rrweb/PostHog session capture has enough activity or when a lead crosses Brown Belt.
  - Claude Haiku receives the event stream only, not raw private form fields, and returns 3-5 timestamped "buying intent moments".
  - Moments are written to `session_annotations` and mirrored into the lead activity timeline with a link to the relevant recording timestamp.
  - Example activity: "Hovered over BJJ performance delta card for 42s, then opened booking page."
- **Anonymous intent score mirror (CIE-23)**:
  - Client-side Zustand score increments from PostHog events before a visitor identifies themselves.
  - When the visitor submits a form, chat email, audit URL, or booking hold, the anonymous score is merged into the lead and all threshold events become `activities`.
  - Thresholds: `0-20` silent, `21-40` soft command-palette hint, `41-69` inline audit/banner, `70+` one-time exit-intent or same-week-call CTA.
- **Intent Timeline Scoring (CIE-28)**:
  - `packages/crm-core/intent.ts` reduces ordered events into `whyHot` explanations.
  - The CRM never shows a bare score without the top reasons: audit reopened twice, comparator dragged across booking section, pricing viewed, booking abandoned at time selection, email clicked, return visit within 72 hours.
  - Lead detail page displays a timeline with causality labels and a "Use in reply" button that inserts the explanation into the email composer.
  - Explanations are deterministic first; AI only rewrites them for readability.

**Acceptance criteria for Phase 5**

- [x] Submitting the public lead form creates a row in `leads`, an `activities` row, and triggers an autoresponder email + an internal alert.
- [x] Score updates in real time (verify `/admin/leads/[id]` reflects new score within 2s of an activity).
- [x] Dragging a deal card across pipeline stages persists and shows toast.
- [x] Sending an email from the composer arrives in the test inbox; reply via Resend webhook attaches to the same thread.
- [x] Reports dashboard shows accurate totals against Drizzle queries.
- [x] All payload access control prevents non-admins from reading leads.
- [x] React Flow sequence builder saves a 10-node graph; runtime walks it correctly with idempotent step logs.
- [x] Pausing a sequence globally stops in-flight runs without losing state; resume continues from `currentNodeId`.
- [x] "Next best action" card surfaces a suggestion for any lead with ≥ 1 activity; "Do it" executes the action and records feedback.
- [x] Thread summarization on a 12-message thread returns TL;DR + open questions + draft reply within 3 seconds.
- [x] Lead intelligence run produces tech fingerprint, pain points, likely objections, and proposal scaffold for a test academy URL.
- [x] Lead score maps to the correct belt stage and writes a promotion activity when crossing a threshold.
- [x] A consented comparator/session recording produces at least 3 AI-annotated "buying intent moments" in the CRM timeline.
- [ ] A lead score of 70+ shows a "why hot" explanation based on ordered activities, not just total points.
- [ ] Anonymous session intent merges into the lead record after email capture without duplicating activities.

---

### PHASE 6 — The Live Iframe Comparator (No Videos, No Snapshots)

**Goal:** Ship the differentiator. Two real, live, deployed sites side by side. Drag a divider; both scroll in sync; toggle device frames; works on mobile via stack/tabs/scrubber. Performant (lazy, idle-time, prefetched). Built once, used on every project page.

#### 6.1 Snapshot deployment pipeline

Each old site and each new site is its own Cloudflare Pages project. Source can be:
- A static export (most modern revamps will already be) — push to a dedicated GitHub repo, connect to Pages.
- A legacy PHP/Rails/WordPress site — containerized with Docker, deployed to **Fly.io** with auto-stop. Each Fly.io machine sleeps when idle (~150 ms wake on first request).
- A truly unrunnable site (deprecated PHP 5, dead APIs) — re-rendered into static HTML using a Puppeteer-driven full-DOM mirror that crawls the live URL, captures full DOM + assets, and emits a deterministic static directory. **This is still a live HTML iframe, never a screenshot or video.** It runs the original CSS/JS but with frozen API responses where needed.

Onboarding a new project:
1. Create two GitHub repos `snapshots/old-{slug}` and `snapshots/new-{slug}`.
2. `pnpm scripts/onboard-snapshot.ts {slug}` scaffolds:
   - Cloudflare Pages project via Wrangler API.
   - Custom domain `old-{slug}.combatconversions.online` / `new-{slug}.combatconversions.online`.
   - GitHub Action to deploy on push.
   - `_headers` file with the correct CSP.
   - Injection of `/sync-bridge.js` at build time.
3. Add the project to the `projects` collection in Payload with `oldUrl` and `newUrl`.

#### 6.2 The `_headers` file (per snapshot)

```
/*
  Content-Security-Policy: frame-ancestors https://combatconversions.online https://www.combatconversions.online
  X-Content-Type-Options: nosniff
  Referrer-Policy: no-referrer
  Permissions-Policy: interest-cohort=()
  Cross-Origin-Resource-Policy: cross-origin
  Cache-Control: public, max-age=300, s-maxage=86400
```

CI checks: every snapshot repo's `_headers` file matches this template; PR fails otherwise.

#### 6.3 The scroll-sync bridge

The base `/sync-bridge.js` (~30 lines before optional telemetry modules) is injected into every snapshot's `<head>` at build time:

```js
(function () {
  if (window.parent === window) return;
  let lockEnabled = true;
  const post = () => {
    const h = Math.max(document.body.scrollHeight, document.documentElement.scrollHeight) - window.innerHeight;
    const ratio = h > 0 ? window.scrollY / h : 0;
    parent.postMessage({ kind: 'cc:scroll', ratio }, '*');
  };
  window.addEventListener('scroll', post, { passive: true });
  window.addEventListener('message', (e) => {
    if (!e.data || e.data.kind !== 'cc:scroll-set' || !lockEnabled) return;
    const h = Math.max(document.body.scrollHeight, document.documentElement.scrollHeight) - window.innerHeight;
    window.scrollTo(0, h * e.data.ratio);
  });
  window.addEventListener('message', (e) => {
    if (e.data?.kind === 'cc:scroll-lock') lockEnabled = !!e.data.enabled;
  });
})();
```

#### 6.4 The Comparator React component

`packages/ui/comparator/Comparator.tsx`:

```tsx
type Props = {
  oldUrl: string;
  newUrl: string;
  defaultMode?: 'split' | 'tabs' | 'stacked' | 'scrubber';
  device?: 'desktop' | 'tablet' | 'mobile';
  posterOld?: string;   // optional poster for instant paint
  posterNew?: string;
};
```

Internal architecture:
- IntersectionObserver delays iframe creation until 50% visible.
- Two `<iframe>`s positioned absolutely in a relative container, `loading="lazy"`, `sandbox="allow-scripts allow-same-origin allow-forms"`, `referrerpolicy="no-referrer"`, `importance="low"`, `fetchpriority="low"`.
- Vertical drag divider (Motion `useDragControls` + `pointermove` listener) updates a CSS `clip-path: inset(0 calc(100% - var(--split, 50%)) 0 0)` on the right iframe — no React re-render per pixel; pure CSS variable update.
- `onLoad` of each iframe → `iframe.contentWindow.postMessage({ kind: 'cc:scroll-lock', enabled: true })`.
- Parent listens for `message` events of kind `cc:scroll`, applies the ratio to the *other* iframe via `cc:scroll-set`. Throttled with `requestAnimationFrame`.

Modes:
- **Split (desktop default)**: vertical divider, both iframes full-height.
- **Tabs**: a single iframe at a time, persisted scroll position via `cc:scroll`.
- **Stacked (mobile default)**: both iframes stacked vertically; "Jump to After" sticky CTA.
- **Scrubber**: horizontal slider control (Radix Slider) bound to the divider position, animatable, great for screen-recorded social posts. Spacebar plays a 5-second auto-scrub animation.

Device frames:
- Wrap both iframes in toggleable Desktop / Tablet / Mobile mockup CSS frames (no JS heavy; pure CSS).
- The mockup adjusts the iframe's `width` and `height` styles to simulate the device viewport.

PostHog instrumentation (every interaction):
- `iframe_loaded` (with `loadTimeMs`, `side: old|new`).
- `comparator_mode_changed` (with new mode).
- `comparator_dragged` (with finalRatio, dragDuration, projectId).
- `comparator_device_changed`.

#### 6.5 Performance tactics

- **No poster screenshots in the comparator.** Iframes paint into the layout from the start with `background: var(--color-accent-soft)` and a subtle "Loading live preview" skeleton until `onLoad` fires. (We are not using snapshot images per C-2.)
- **Prefetch** the smaller iframe target with `<link rel="prefetch">` when the visitor scrolls 30% down.
- **Aggressive Cloudflare cache** (`s-maxage=86400`) on the snapshot deployments.
- **One-time JS warm**: parent uses `requestIdleCallback` to inject the iframes once main thread is free.
- **No Lenis inside iframes** — they have native scroll; we only sync the ratio.

#### 6.6 Accessibility

- Divider has `role="separator"`, `aria-orientation="vertical"`, `aria-valuenow`, keyboard arrow controls (left/right arrows step ±1%, page-up/down step ±10%).
- Mode toggle is a `role="radiogroup"`.
- Each iframe has a `<title>` attribute with "Old version of {client} site" / "New version of {client} site".
- Skip link "Skip past comparator" for screen readers.

#### 6.7 Visual regression

Playwright VR test: load the comparator, drag to 25%, 50%, 75%; screenshot each state; compare against baseline. Runs on every PR.

#### 6.8 Annotation overlay system (E-13)

The single largest sales-call superpower: prospects (or you, on a sales call) can drop persistent annotations onto either iframe — "look at this CTA placement," "this LCP element used to be 3.2 s."

- **Schema** (`packages/db/schema/annotations.ts`):
  - `comparator_annotations` (id, projectId, side: `'old' | 'new'`, x: numeric (0..1 ratio of viewport), y: numeric, scrollRatio: numeric, deviceMode: enum, text, createdById?, createdAt, isPublic).
- **Authoring UX**:
  - In admin / authenticated demo mode, holding `Alt` and clicking inside either iframe drops a pin at that exact `(x, y)` ratio for the current scroll position and device mode. A floating textarea appears for the annotation text.
  - Pins are stored relative to the *content*, not the viewport — when the iframe is scrolled, pins translate via the same `scrollRatio` projection used by the bridge.
  - Drag a pin to reposition; right-click to delete; `Cmd+Z` undoes (Zustand history stack).
- **Public viewing UX**:
  - Pins marked `isPublic=true` render as small numbered circles. Hover/tap reveals the text in a floating Radix Popover.
  - A toggle in the comparator header turns annotations on/off; default = off so first-time visitors see a clean comparator.
- **Sync across iframes**:
  - Pins on the "old" side scroll with that iframe's scroll position; the bridge projects pins to the equivalent position on the "new" side when the user switches sides in tabs mode.
- **Author tools**:
  - The Payload admin gets a `/admin/projects/[id]/annotations` view: a list, bulk edit, "promote 5 pins to public" action.
  - AI assist: a "Suggest annotations" button runs an audit-style Claude pass on the new site and emits 3-5 suggested public pins. Author reviews and clicks "publish."
- **Postgres**: an index on `(projectId, isPublic, side)` covers the rendering query.
- **Performance**: pins render as a single SVG layer over each iframe; `pointer-events: none` everywhere except on the pin itself, so nothing is intercepted from the iframe content underneath.

#### 6.9 Comparator session recording / playback (rrweb) (E-14)

Sales calls become reviewable: every time a lead drags the divider, switches modes, or scrolls, we can replay it.

- **Library**: **`rrweb`** for capture, **`rrweb-player`** for playback.
- **Capture** (only when consented or behind admin auth, never silently for anonymous traffic):
  - On case-study pages where the visitor has the `comparator_recording_consent` flag set in the cookie banner (E-30), `rrweb.record({ checkoutEveryNms: 30000 })` runs scoped to the comparator container only — not the whole page.
  - Events stream over a debounced `fetch` to `/api/comparator/recording` which writes to R2 (`recordings/{projectId}/{sessionId}.json.zst`) in 30 s chunks.
  - Each chunk is signed with HMAC at the worker so chunks can't be tampered with by a hostile client.
- **Storage**: R2 lifecycle rule deletes recordings after 90 days unless an admin marks them `pinned: true`.
- **Playback** (`/admin/recordings`):
  - List of recordings with filters by project, lead, date.
  - Click → player with rrweb-player + a synchronized timeline overlay of `posthog` events captured at the same time (so we see "comparator_dragged" markers on the playback bar).
  - Bookmark a moment (the timestamp + 10s preceding) for sharing in Combat CRM activity entries.
- **Privacy**:
  - Inputs are masked by default (`maskAllInputs: true`).
  - The first time a visitor's recording is captured, an activity row is written so the founder always knows recordings exist for that lead.
  - DSAR delete (E-30) wipes all rrweb chunks tagged with that lead's email or session.
- **Cost**: rrweb chunks compress to ~50 KB / minute; even at 10 minutes / lead × 1000 leads, R2 cost is < $0.20 / month.

#### 6.10 Shared-cursor co-browse mode (E-15)

For live sales demos: prospect and founder both view the comparator on their own machines, both cursors visible to each other in real time.

- **Transport**: **PartyKit** (Cloudflare Durable Objects under the hood) — chosen because it integrates directly with our existing Cloudflare Pages footprint, needs no new vendor account, and ships per-room ephemeral state.
- **Room model**: `/co-browse/[shortCode]` URL spawns or joins a Durable Object room. Two participants max in MVP (founder + prospect), 5 max post-launch.
- **Synced state per room**:
  - Cursor position of every participant (debounced to 30 fps).
  - Current comparator divider ratio.
  - Current scroll ratio of each iframe.
  - Current mode (split / tabs / stacked / scrubber).
  - Current device frame.
  - Any annotations currently being authored.
- **UX**:
  - Cursors are colored, named pills (the prospect's name from the booking + "You" for the founder).
  - One "presenter mode" toggle — when on, follower(s) automatically mirror the presenter's divider/scroll/mode; when off, everyone explores independently.
  - Voice/video is **out of scope** here — we send a Whereby/Daily.co link separately. This is purely the *spatial* sync.
- **Security**:
  - The short code is HMAC-signed and includes a TTL (default 60 minutes).
  - The room destroys itself when the founder leaves.
  - Only authenticated founders can create rooms; prospects join via signed link only.
- **Bandwidth**: < 5 KB/s per participant at 30 fps cursor + 10 fps scroll updates.
- **Use cases**:
  - Discovery call: founder shares `/co-browse/abc123` mid-call, both navigate the live comparator together.
  - Async review: prospect explores at their own pace; founder reviews the rrweb recording later (E-14 hooks in).

#### 6.11 Bridge-protocol contract testing (E-01)

The `cc:scroll`, `cc:scroll-set`, and `cc:scroll-lock` postMessage payloads are a contract between the parent comparator and every snapshot's `sync-bridge.js`. Drift = silent breakage.

- **Schema source-of-truth**: `packages/comparator-protocol/schema.ts` exports Zod schemas for every message kind. Both sides import from this package.
- **Build-time check**: `sync-bridge.js` is generated from `packages/comparator-protocol/bridge-template.ts` via `tsup` on every snapshot's CI build, so it always reflects the current schema. A snapshot CI job fails if it's checked in with a stale schema hash.
- **Contract test** (`packages/comparator-protocol/__tests__/contract.spec.ts`):
  - Spins up a fake parent and a fake bridge in jsdom.
  - Asserts every kind of payload round-trips correctly.
  - Asserts unknown payloads are silently dropped.
  - Asserts schema drift fails: if a new field is added to the parent's payload but missing from the schema, the test fails.
- **Cross-repo consumer**: a tiny GitHub Action `verify-bridge-version.yml` runs in **every snapshot repo** on push, compares the embedded bridge's schema hash with the latest schema hash from the main monorepo (fetched via `GITHUB_TOKEN`), and fails if they diverge by more than one minor version. This forces snapshots to be re-deployed when the protocol changes.
- **Gradual rollout**: when the protocol ships a new field, the parent supports both the old and new schema for one minor-version cycle. The cycle's expiry date is encoded in the schema file (`SCHEMA_DEPRECATIONS`), and a CI job warns when a deprecation lapses.

#### 6.12 Conversion-intelligence comparator layer (CIE-01, CIE-05, CIE-07, CIE-13, CIE-25, CIE-27)

The comparator proves the revamp visually; this layer proves the revamp behaviorally and operationally while keeping the core rule intact: **the user is still interacting with live HTML in iframes**.

- **Automated Performance Delta Pipeline (CIE-01)**:
  - Every snapshot deploy webhook triggers the audit worker for both old and new URLs.
  - Lighthouse CI runs desktop + mobile; Playwright runs UX micro-metrics: hero CTA tap time, booking-form submit latency, mobile menu open time, click depth to trial booking, form-field count, visible CTA count, and main-thread idle time.
  - Results are written to `performance_deltas` and recomputed into public `proof_delta_cards`.
  - Case studies and `/work` cards show live badges like "+42% faster LCP", "booking path 7 clicks → 2", or "form interaction 3.1x cleaner".
  - The RAG layer ingests delta summaries so Ask Sensei and the audit report can cite concrete proof from similar revamps.
- **Behavioral Comparator Analytics (CIE-05)**:
  - The bridge schema extends beyond `cc:scroll` to emit `cc:section-visible`, `cc:cta-hover`, `cc:scroll-velocity`, `cc:dead-click`, and `cc:viewport` messages.
  - Parent-side comparator captures divider path over time, drag duration, final ratio, mode switches, device toggles, and scroll lock toggles.
  - Iframe-side IntersectionObserver maps dwell time by section. Selectors are hashed and allow-listed so raw page text does not leak unnecessarily.
  - Events go to PostHog and mirror to `interaction_events`; identified leads also get compressed CRM activities.
- **Conversion Replay Engine (CIE-07)**:
  - A public/admin toggle switches the comparator between **Design View** and **Conversion View**.
  - Conversion View draws aggregate overlays: click hotspots, scroll maps, rage-click zones, dead-click zones, CTA attention percentages, and before-vs-after interaction deltas.
  - Aggregates are computed nightly from `interaction_events` into `heatmap_aggregates`; public pages only show anonymized, minimum-sample overlays (`sampleSize >= 30`) to avoid exposing individual behavior.
  - Admin mode can inspect lower-sample overlays but clearly labels them "directional".
- **Ghost Dojo saliency overlay (CIE-13)**:
  - A lazy-loaded TensorFlow.js model predicts first-3-second visual attention on each iframe viewport.
  - The model runs client-side when the saliency toggle is enabled; no screenshot is used as the comparator experience and no external API call is made.
  - Reviewed saliency output can be stored in `saliency_maps` for authoring notes, but the live overlay remains generated on demand.
  - Reduced-motion users get a static opacity overlay rather than animated heat shimmer.
- **Proof Delta Engine display layer (CIE-25)**:
  - Expands case-study proof beyond raw Lighthouse: Core Web Vitals, accessibility, SEO, CTA visibility count, form-friction score, booking-path click depth, trial-signup estimate, and mobile load time.
  - Every public metric includes a source label (`synthetic`, `beacon`, `observed`, `modeled`) and confidence level.
  - Metrics with low confidence stay admin-only until enough data exists.
- **Demo reliability hook (CIE-27)**:
  - Comparator rendering reads the latest `snapshot_health_checks`.
  - If a snapshot is unhealthy, admin sees "demo readiness failed" with exact cause; public page can fall back to the last-known-good deployment hash while preserving live iframe behavior.

#### 6.13 Versioned comparator timelines (CIE-09)

The default sales story remains old vs new, but the data model supports a longer optimization narrative: `V1 → V2 → V3 → Live`.

- **Data model**: `project_versions` replaces the hard-coded assumption that every project has only `oldUrl` and `newUrl`. The `projects.oldUrl` / `projects.newUrl` fields remain convenience denormalizations for the default compare pair.
- **Comparator API**:
  ```tsx
  <ComparatorTimeline
    projectId={project.id}
    versions={project.versions}
    defaultPair={['old', 'live']}
  />
  ```
- **UX**:
  - Timeline control sits above the comparator with compact version pills: Original, Sprint 1, Sprint 2, Live.
  - User can compare any adjacent pair or pin one side while scrubbing the other.
  - Guided moments (CIE-02) can target a specific version pair.
- **Snapshot hosting**:
  - Versions follow the same Cloudflare Pages pattern: `acme-v1`, `acme-v2`, `acme-v3`, `acme-live`.
  - Each version must pass the same CSP, bridge, health, and performance checks as old/new snapshots.
- **Strategic use**:
  - Case studies can show ongoing optimization retainers, not just a one-time redesign.
  - Monthly updates become content: "What changed in the April conversion sprint."
  - Metrics roll up by version so CIE-01 deltas can show staged gains.

**Acceptance criteria for Phase 6**

- [ ] Onboarding script `pnpm scripts/onboard-snapshot.ts demo` provisions both Pages projects and deploys a static "Hello / Goodbye" pair with the bridge injected.
- [ ] Visiting `/work/demo` shows two iframes scrolling in sync.
- [ ] Dragging the divider runs at 60fps on a 5-year-old laptop.
- [ ] Mobile view auto-switches to stacked.
- [ ] Toggling tabs preserves scroll position.
- [ ] Scrubber mode auto-plays smoothly.
- [ ] Lighthouse on `/work/demo` ≥ 90 (note: comparator is heavy by definition; we lazy-load to keep this score).
- [ ] CSP is enforced — embedding either snapshot URL from a third-party site fails.
- [ ] No video, no static screenshot, no GIF anywhere in the comparator UX.
- [ ] Alt+click drops a pin that survives scroll, mode, and device changes; pin position projects accurately across iframes.
- [ ] AI-suggested annotations produce 3-5 reasonable pins for a sample case study.
- [ ] rrweb captures a 60 s comparator interaction and plays it back with PostHog event markers.
- [ ] Co-browse room syncs two cursors, divider, and scroll across two browsers with < 100 ms p95 latency.
- [ ] Schema drift in a snapshot's `sync-bridge.js` fails its CI build.
- [ ] Snapshot deploy triggers Lighthouse + Playwright UX micro-metrics and writes a `performance_deltas` row.
- [ ] Comparator emits section dwell, scroll velocity, CTA hover, and divider-path telemetry without breaking the E-01 contract tests.
- [ ] Conversion View renders aggregate hotspots and scroll-depth overlays above both live iframes with a minimum-sample guard.
- [ ] Ghost Dojo saliency overlay lazy-loads, runs client-side, and can be toggled off instantly.
- [ ] Proof Delta cards render on a demo case study and label each metric's source and confidence.
- [ ] A demo project with four versions can compare Original vs Sprint 1, Sprint 1 vs Sprint 2, and Sprint 2 vs Live without changing component code.

---

### PHASE 7 — Portfolio Pages, Case Studies & Content Architecture

**Goal:** All public marketing pages exist, content model is fully wired into Payload, the case-study template is bulletproof, and we have a niche-service pages strategy for SEO.

#### 7.1 Information architecture

Public routes:
- `/` — Homepage (hero, stats, featured comparators, niches, services, CTA).
- `/work` — Filterable masonry of all projects (by niche, by tech, by location).
- `/work/[slug]` — Case study (the deep page).
- `/services/[niche]` — Niche service landing pages: bjj-academy-websites, mma-gym-websites, muay-thai-websites, krav-maga-websites, karate-school-websites, kickboxing-website-design, taekwondo-website-design, mixed-martial-arts-website.
- `/locations/san-diego` (and other future cities).
- `/process` — How we work (5 steps, animated GSAP timeline).
- `/about` — Founder story, photos, timeline.
- `/journal` — Blog.
- `/journal/[slug]` — Blog post.
- `/playground` — Interactive niche demo widgets (class scheduler, intro funnel calculator, belt tracker, parent comm preview, online booking flow, member portal preview).
- `/benchmarks` — Martial Arts Benchmark Index.
- `/audit` — AI audit landing.
- `/audit/[id]` — Audit results.
- `/sandbox/[id]` — Qualified-lead simulation sandbox (feature-flagged).
- `/book/[providerSlug]/[eventTypeSlug]` — Combat Calendar booking page.
- `/booking/[token]` — Public booking detail (cancel/reschedule).
- `/contact` — Plain contact form + map of San Diego.

#### 7.2 Case study template

`/work/[slug]/page.tsx` is a server component that:
1. Fetches the project via Payload Local API (no HTTP).
2. Renders the hero (client logo + niche badge + tagline + "View Live Comparison" sticky CTA).
3. Renders narrative MDX (audit findings, what we changed) with embedded blocks: `<MetricCard>`, `<TechChip>`, `<ComparatorEmbed>`.
4. The Comparator (Phase 6) sits as a pinned full-viewport section halfway down.
5. Animated **MetricsBefore vs MetricsAfter** dashboard and Proof Delta cards (counters animate when scrolled into view).
6. **Tech-stack chips** row.
7. **Testimonial** quote block (text-only — no audio/video per C-1).
8. **Key features added** (icons + titles + descriptions).
9. **Process timeline** (collapsible, 4–6 steps, GSAP-pinned).
10. **Conversion lift** big-number callout + Dojo Pulse before/after.
11. **Related projects** (3 same-niche).
12. **Guided Demo** rail for highlight moments.
13. **CTA card** linking to `/audit` and `/book/founder/discovery-call`.
14. JSON-LD `CreativeWork` + `BreadcrumbList`.

#### 7.3 Filterable masonry grid

`/work/page.tsx`:
- Reads all projects from Payload Local API.
- Filters: niche (multi-select), tech (multi-select), metric focus (speed / SEO / leads / a11y), location.
- Layout: CSS Grid masonry (Chrome 121+, fallback to JS-Masonic on older browsers).
- Each card is a static thumbnail of the new site's hero (one screenshot allowed for the card, since this is *outside* the comparator UX) plus a hover-reveal of the metric delta.
- Click → `/work/[slug]`.
- Filter changes use the URL search params (deep linkable).

(Note: per C-2, screenshots are forbidden *as substitutes for the live comparator*. Card thumbnails are admin-uploaded marketing screenshots used for grid hover affordance only — they are not pretending to be the live experience.)

#### 7.4 Niche service pages

Each `/services/[niche]` page (8 of them) is largely identical in structure but different content:
- Hero — niche-specific pain ("Your BJJ academy's website is leaking trial sign-ups").
- "What dojo owners get" — bulleted outcome list.
- 3 case studies for that niche (live comparators inline).
- FAQ (10+ Q/A).
- Process snapshot (pulled from `/process`).
- CTA → `/audit` and `/book/founder/discovery-call`.
- JSON-LD `Service` + `FAQPage`.

The niche-specific content lives in Payload `pages` collection, identified by `slug = 'services/bjj'` etc. The Lexical editor with custom blocks lets us reuse the case-study comparator block.

#### 7.5 Process page

Visual: 5-step horizontal scroll-pinned timeline (GSAP ScrollTrigger pin + horizontal translate):
1. Discovery call (Cal.com — replaced by **Combat Calendar embed**).
2. Audit & strategy (links to `/audit`).
3. Design system & wireframes.
4. Development (Lighthouse-budget callout).
5. Launch & iterate (90-day post-launch optimization).

Each step expands on click and shows 2 mini case-study cards.

#### 7.6 Journal / blog

`/journal` is a feed of posts. Posts are MDX in Payload (Lexical with custom code-block, callout, tweet-embed, and comparator-embed blocks). Each post renders with `next-mdx-remote-client` + `rehype-pretty-code` + `shiki` for code highlighting.

Post types:
- "Behind the Revamp" — long-form per project.
- "Niche playbooks" — "How a BJJ academy intro funnel should work."
- "Performance teardowns" — public-site audits.

Ship with 4 launch posts.

#### 7.7 Interactive niche demo widgets

Each widget is an embeddable React component that can be dropped into any case study or `/playground/[widget]` page:
1. **Class schedule grid** (timeline by day, filter by discipline).
2. **Intro-offer funnel calculator** — input current trial conversion, see annual revenue lift if doubled.
3. **Belt-tracking dashboard mockup**.
4. **Parent comm SMS preview**.
5. **Online booking flow** (3 steps animated — *not* the real Combat Calendar; this is a smaller demo).
6. **Member portal preview**.

These also live as standalone `/playground/[widget]` pages for long-tail SEO.

#### 7.8 Sitemap, robots, OG

- `app/sitemap.ts` auto-generates from Payload (projects, journal posts, niches, locations).
- `app/robots.ts` — disallow `/admin`, `/api`, `/booking`, allow everything else.
- Dynamic OG images via `@vercel/og` (works on Cloudflare Workers via `next/og`): per project, render a composite OG with the client name, niche, "Before / After" thumbnails (admin screenshots, allowed for OG only — not for the comparator UX).

#### 7.9 Cmd+K palette

`packages/ui/primitives/CommandPalette.tsx`:
- Triggered by `cmd/ctrl+k`.
- Searches projects, niche pages, journal posts via the AI search route (Phase 8).
- Keyboard navigation, recent searches, suggested queries.

#### 7.10 Programmatic SEO matrix — niche × city (E-25)

To capture every long-tail "{niche} academy website {city}" search, we generate a matrix of pages programmatically. Quality stays high because every page is content-aware, not boilerplate.

- **Schema** (Payload collections):
  - `programmatic_pages` (niche, city, state, country, slug, hero, intro, faq jsonb, relatedProjectIds jsonb, lastReviewedAt, publishedAt, isPublished).
  - `cities` (slug, name, region, country, geo, blurb, populationBracket, marketSizeBucket).
- **Generation pipeline** (`scripts/generate-programmatic-pages.ts`):
  1. Take the niche × city cross-product (8 niches × initial 30 SoCal cities = 240 candidate pages; expandable later).
  2. For each cell, score "should we publish?" based on (a) a competitor density check via Google Search Console API, (b) is there at least one related project in this niche or a neighboring city, (c) does the city have a `blurb` longer than 80 words.
  3. For cells that pass, draft the page with **Claude Sonnet 4.6**:
     - Hero copy mentioning the city + niche.
     - 6-section body referencing real local landmarks, the city's martial-arts scene, related case studies (if any), our process.
     - 8-question FAQ targeting the city + niche.
     - JSON-LD `Service` + `LocalBusiness` + `FAQPage`.
  4. **Human gate**: every draft is created with `isPublished=false` and routed into a Payload "Programmatic page review" queue. The founder approves, edits, or rejects each one. **No page goes live without human review** to avoid AI slop and Google demotion risk.
- **Routing**: `/services/[niche]/[city]` (e.g., `/services/bjj/encinitas`). Adds to sitemap automatically.
- **Internal linking**: each programmatic page links upward to `/services/[niche]` and `/locations/[city]`, sideways to 3 related programmatic pages, downward to 2-3 case studies.
- **Quality gates**:
  - Lighthouse SEO ≥ 95 enforced by the same CI budget as case studies.
  - A "Refresh review" cron flags any page whose `lastReviewedAt` is older than 9 months for re-review.
  - Pages with < 1 organic visit / month after 6 months get auto-noindex flag with a 30-day grace period.
- **Anti-spam**: `programmatic_pages` rows include a `qualityScore` set by Claude on draft (1-10); pages < 7 are auto-rejected with a reason logged for prompt-eval feedback.

#### 7.11 Embedding-driven internal linking (E-26)

When authoring any case study, journal post, or programmatic page, the editor surfaces high-relevance internal-link suggestions.

- **Where**: a custom Payload Lexical editor extension (`packages/ui/payload/LinkSuggester.tsx`). When the cursor is in a paragraph and the author presses `Cmd+L`, a Radix Popover lists 5 most-similar internal pages with one-click insert.
- **Pipeline**:
  1. Take the current paragraph (or selection if any).
  2. Embed via `text-embedding-3-small`.
  3. Cosine-similarity search against `project_embeddings` + new tables `journal_embeddings` and `programmatic_page_embeddings`.
  4. Re-rank top 20 → 5 with **Claude Haiku 4.5** prompted to consider topical fit, link diversity, and anchor-text suggestion ("Use this anchor: 'how a BJJ academy intro funnel should work'").
  5. Render each suggestion with: target slug, suggested anchor text, similarity score, "preview" button.
- **Site-wide internal-linking audit** (cron, weekly):
  - Find orphan pages (zero inbound internal links) → flag for editorial.
  - Find over-linked pages (> 30 inbound) → suggest cluster split.
  - Find broken anchors (link to nonexistent slug) → auto-create a redirect or fail the build.
- **Reverse linking**: when a new case study is published, run the embedding query across **existing pages** and surface the top 5 candidates where the new case study should be linked from. Editor sees a "Suggested back-links" inbox with one-click insert into each candidate.
- **No black-hat behavior**: anchor text suggestions are content-derived, not over-optimized; we never silently inject links — every suggestion requires a human accept.

#### 7.12 Per-platform OG image variants (E-27)

Each shareable URL gets a **family** of OG images, optimized per platform.

- **Generator**: `app/api/og/[type]/route.ts` using **`@vercel/og`** (works on Cloudflare via `next/og`) — accepts `type`, `slug`, and `platform` query params and renders a different layout per platform:
  - **Twitter** (1200×675): high-contrast, large brand mark, headline left-aligned, before/after thumbnail strip on the right, 3-4 word tagline overlay.
  - **LinkedIn** (1200×627): more body copy, founder photo bottom-left, conversion-lift chart overlay, professional palette.
  - **Facebook** (1200×630): emotionally-led — single big metric ("+312% trial sign-ups") with the client name underneath.
  - **Slack / Discord / Mastodon** (1200×630, but constrained text density for unfurls): minimal — logo + URL + tagline, no chart.
  - **iMessage / WhatsApp** (1200×1200, square): icon-first composition for chat-thumbnail-friendly framing.
- **Selection**: the User-Agent / Referer of the crawler (Twitterbot, LinkedInBot, Facebot, Slackbot, etc.) is sniffed in middleware and the appropriate `og:image` is emitted via a per-request `<meta property="og:image">` rewrite. For social previews where we *can't* sniff the bot reliably, we emit multiple `og:image` entries with `og:image:type` discriminators where the spec allows.
- **Authoring control**: each `projects` row gains an `ogVariants: jsonb` with optional per-platform overrides (custom headline, custom accent color, custom thumbnail crop). Defaults are good; overrides are optional.
- **AI-assisted defaults**: when a project is published without overrides, a one-shot Claude pass drafts a per-platform headline appropriate to each medium's tone (Twitter: punchy; LinkedIn: business-led; Facebook: emotional). Founder reviews in the Payload admin.
- **Caching**: every variant is cached at the Cloudflare edge with `s-maxage=2592000` (30 days) keyed by `(slug, platform, version)`; `version` is bumped via Payload `afterChange`.
- **A/B test variants**: the post-launch experimentation framework can swap entire OG image families to test which converts best for paid social.

#### 7.13 Guided tours, similar academies, and offer experimentation (CIE-02, CIE-03, CIE-21, CIE-22, CIE-29)

The public portfolio becomes a guided, personalized proof surface instead of a generic gallery.

- **Guided Comparator Tours / Highlight Moments (CIE-02)**:
  - `projects` exposes `highlightMoments` from the `highlight_moments` table:
    ```ts
    type HighlightMoment = {
      label: string;
      scrollRatio: number;
      dividerRatio: number;
      description: string;
      deviceMode?: 'desktop' | 'tablet' | 'mobile';
    };
    ```
  - Case-study template adds a compact "Play Guided Demo" segmented control.
  - Clicking a moment uses GSAP + Motion to animate iframe scroll + divider ratio to the exact point.
  - Floating explanation overlay disappears after 4 seconds and never blocks iframe interaction.
  - No video, no GIF, no screenshot substitution; this is live iframe choreography.
- **URL-based Similar Academy Personalization (CIE-03)**:
  - Any URL capture point (`/audit`, hero CTA, chatbot tool call, exit-intent) queues an embedding of the submitted site's text + extracted visual-feature summary.
  - Fast pgvector query returns top-2 similar projects by niche, geography, tech stack, and page-structure distance.
  - Returning visitors see the `/work` grid re-ordered with "Similar to your academy" cards first.
  - The audit page can inline "See how we helped a similar BJJ academy in San Diego" cards above the booking CTA.
- **Edge-personalized homepage by niche (CIE-21)**:
  - Homepage reserves exactly two safe personalization slots: hero subheadline and featured-comparator order.
  - Referrer, geo, UTM, and `cc_niche` cookie select a niche/geo variant; no PII required.
  - Variant output is cache-keyed by `(niche, geo, campaign)` and logged to PostHog for experiment analysis.
  - The same content still lives in Payload so there is no forked homepage.
- **Sites Like Yours rail (CIE-22)**:
  - Audit results render a rail of the 3 closest project matches using `similarity_matches`.
  - Each card shows why it matched: same niche, similar tech stack, nearby region, similar booking friction, or similar mobile-speed deficit.
  - The CTA links directly into the relevant live comparator moment, not just the project hero.
- **Offer Experiment Kits (CIE-29)**:
  - Experiments test full offer angles, not isolated button text.
  - Launch kits:
    - Free Website Audit.
    - Trial Class Booking Fix.
    - Speed + Mobile Rescue.
    - Before/After Revamp.
    - Local SEO Lift.
    - 30-Day Conversion Sprint.
  - Each kit defines hero copy, CTA, audit prompt framing, follow-up email, CRM tag, success metric, and target audience.
  - PostHog feature flags assign sessions; CRM stores the kit tag on conversion so win rate by offer is measurable.

#### 7.14 Benchmark Index, Dojo Pulse, and pain-point loop (CIE-11, CIE-14, CIE-18)

The site publishes proprietary martial-arts website intelligence while feeding the CRM and content engine.

- **Martial Arts Benchmark Index (CIE-11)**:
  - `/benchmarks` publishes aggregate niche-level findings: average mobile performance, CTA visibility, booking friction, SEO quality, trust-signal score, intro-offer visibility, and Dojo Pulse percentiles.
  - Benchmarks come from audits, public teardowns, beacon reports, and case-study deltas.
  - Public rows use minimum sample thresholds and rounded bands; admin sees precise distributions.
  - Programmatic SEO pages can cite benchmark facts where local sample size is enough.
- **Dojo Pulse score (CIE-14)**:
  - Every audit result and case study shows a branded 0-100 score with components:
    - performance and Core Web Vitals.
    - mobile booking-flow speed.
    - parent-communication form accessibility.
    - trial-signup funnel friction.
    - belt-level/class content discoverability.
    - CTA contrast and visibility.
    - trust-signal completeness.
  - Case studies can display `Dojo Pulse: 34 → 87`.
  - The score feeds CRM lead scoring and Ask Sensei explanations.
- **Makiwara Board pain-point widget (CIE-18)**:
  - Non-modal bottom-corner widget asks: "What hurts most about your current academy website?"
  - Options: slow load, no online booking, parents cannot find schedule, weak trial offer, no trust signals, poor mobile layout, plus free-text other.
  - Each tap writes `pain_points`; optional email unlocks a tailored micro-audit snippet.
  - Weekly AI aggregation turns pain trends into content prompts, FAQ updates, and offer-kit ideas.
  - Widget respects consent settings and never blocks the core page.

**Acceptance criteria for Phase 7**

- [ ] All public routes render with real Payload-driven content.
- [ ] `/work` filters correctly via URL params.
- [ ] At least 3 case studies have full comparators wired up.
- [ ] All 8 niche service pages render with their own copy and 3 case studies each.
- [ ] Process page scroll-pin works on desktop and gracefully degrades on mobile.
- [ ] Sitemap.xml and robots.txt are valid and live.
- [ ] OG images render correctly when shared on Twitter/Slack/LinkedIn.
- [ ] All structured data validates with Google's Rich Results Test.
- [ ] Programmatic-page generator drafts at least 50 niche × city candidates with quality score ≥ 7; founder review queue is functional.
- [ ] Lexical link-suggester returns 5 high-relevance internal targets for any selected paragraph.
- [ ] OG image generator returns visibly distinct outputs per platform (Twitter / LinkedIn / FB / Slack / iMessage); cached at the edge with 30-day TTL.
- [ ] Guided Demo plays at least 3 highlight moments on a live comparator and exits cleanly on user interaction.
- [ ] Submitting a URL causes `/work` and `/audit/[id]` to surface top similar academy projects with visible match reasons.
- [ ] Homepage can serve a BJJ-referrer variant that changes only the approved personalization slots.
- [ ] At least 3 offer experiment kits are configured end-to-end with hero copy, CTA, audit prompt, email follow-up, CRM tag, and success metric.
- [ ] `/benchmarks` renders aggregate Martial Arts Benchmark Index cards without exposing low-sample data.
- [ ] Dojo Pulse renders on an audit and a case study with component breakdown.
- [ ] Makiwara Board records a pain-point vote and creates a CRM activity when the visitor provides email.

---

### PHASE 8 — AI Suite, RAG, Audit Engine & Lead-Magnet Funnel

**Goal:** Three AI features in production: the chatbot ("Ask Sensei"), the AI audit tool, and semantic search. All routed through Vercel AI SDK 6 + AI Gateway with budget guardrails.

#### 8.1 RAG ingestion pipeline

On every Payload `projects.afterChange`:
1. Concatenate project metadata + case study text → chunk into 800-char overlapping chunks.
2. Call OpenAI `text-embedding-3-small` (1536 dims) for each chunk.
3. UPSERT into `project_embeddings` with the chunk text + embedding + projectId.
4. (Same for journal posts and niche pages.)

#### 8.2 The chatbot — "Ask Sensei"

`apps/web/components/chat/SenseiDrawer.tsx`:
- Floating bubble at bottom-right.
- Opens to a 480px-wide drawer (vaul).
- Uses `useChat` from AI SDK 6 against `/api/chat`.
- Message list with markdown rendering, code highlighting.
- Suggested prompts on first open: "What does a typical revamp cost?", "Show me a BJJ case study", "Audit my site".

`apps/web/app/api/chat/route.ts`:
- Streams via `streamText` with Claude Sonnet 4.6 (`anthropic('claude-sonnet-4-6')`).
- System prompt: persona (the founder), services, process, pricing tiers, niche specialization. Lives in `packages/ai/prompts/sensei.system.md`.
- Tools available to the model:
  - `searchProjects(query: string)` → calls `/api/search`.
  - `getCaseStudy(slug: string)` → returns case study metadata.
  - `bookCall({ name, email, slot })` — `needsApproval: true`. Calls Combat Calendar.
  - `submitLead({ name, email, niche, message })` — `needsApproval: true`. Calls Combat CRM.
  - `runAudit(url: string)` — `needsApproval: true`. Enqueues an audit job.
- Guardrails (AI SDK middleware):
  - **Input filter**: detects prompt injection / off-topic; rejects with a polite redirect.
  - **Output filter**: blocks pricing claims not in the knowledge base, blocks specific timeline promises ("we'll deliver in 3 weeks").
  - Token caps: 3000 in / 1500 out per turn; abort on tab close.
- All transcripts written to `chat_messages` (tied to the lead if identified).

#### 8.3 The AI Audit (the lead magnet)

Architecture:
1. User submits URL on `/audit` (form: URL, email optional).
2. Server Action validates + idempotency-hashes by URL.
3. Writes `audit_requests` row, status `queued`.
4. Publishes job to QStash → Fly.io worker.
5. Fly.io worker (`apps/audit-worker`):
   - Loads URL with Playwright (Chromium headless).
   - Runs Lighthouse CI for desktop + mobile (4 categories each).
   - Captures full-page screenshots → uploads to R2.
   - Extracts: page weight, JS bundle size, fonts, render-blocking resources, image weight, console errors.
   - Sends summary + Lighthouse JSON to Claude Sonnet 4.6.
   - Claude returns structured JSON via `streamObject`:
     ```ts
     {
       scoreSummary: { perf, a11y, bp, seo },
       overallGrade: 'A' | 'B' | 'C' | 'D' | 'F',
       top5Issues: [{ title, severity, impact, fix }],
       nicheRecommendations: string[],         // martial-arts-specific
       estimatedRevampLift: { conversion: string, performance: string, a11y: string },
       dojoPulse: { score: number, components: Record<string, number> },
       predictedRevenueLift: { low: string, high: string, confidence: number },
       similarProjectIds: string[],
       mockupIdeas: string[],
     }
     ```
   - (Optional) Sends mockupIdeas[0] to Nano Banana / DALL-E 3 for a teaser hero mockup → uploads to R2.
   - Writes everything back to `audit_requests`, sets status `succeeded`.
   - Triggers `revalidateTag('audit:'+id)`.
   - Sends Resend email "Your audit is ready: combatconversions.online/audit/{id}".
6. `/audit/[id]` page renders the audit (animated reveal):
   - Big score donut (animated counter).
   - Dojo Pulse component breakdown.
   - Top 5 issues with severity bars.
   - Niche recommendations.
   - Estimated revamp lift cards.
   - Predicted revenue lift range with assumptions.
   - "Sites like yours" rail from pgvector matches.
   - Mockup teaser image (if generated).
   - Strong CTA: "Get this audit done for real — Book a discovery call." Pre-fills the lead form with the URL.

Cost containment:
- Cache audits by URL hash for 7 days.
- Rate limit: 1/IP/hr, 3/email/week.
- First audit free; subsequent ones gated behind email submission.
- Daily budget alert in AI Gateway: hard cap at $25/day.

#### 8.4 Semantic search

`apps/web/app/api/search/route.ts`:
1. Validate `q: string` with Zod.
2. Embed query via `text-embedding-3-small`.
3. SQL: `SELECT projects.*, embedding <=> $1 AS distance FROM project_embeddings JOIN projects ON … ORDER BY distance LIMIT 24`.
4. Optionally re-rank top 8 via Claude Haiku 4.5 with a re-rank prompt.
5. Return `{ results: [{ project, snippet, score }] }`.

UX: powers the Cmd+K palette (Phase 7.9). Also exposed at `/search?q=…`.

#### 8.5 Generative mockup (optional, behind a feature flag)

If the audit's `mockupIdeas[0]` is present, an asynchronous job:
1. Sends a stylized prompt to Nano Banana or DALL-E 3 ("Hero mockup for {niche} academy website with the following improvements: {ideas}, styled in the Combat Conversions brand: minimal, off-white background, deep indigo accents, no kanji, no clichés").
2. Uploads result to R2.
3. Updates `audit_requests.mockup_image_url`.
4. Sends a follow-up email "Your mockup is ready" if the audit page was opened.

#### 8.6 Cost & rate-limiting

| Endpoint | Rate limit | Token cap | Notes |
|---|---|---|---|
| `/api/chat` | 10/IP/min | 3k in, 1.5k out | Per-session abort |
| `/api/audit` | 1/IP/hr | n/a | 1 free, then email-gated |
| `/api/search` | 30/IP/min | embed + 200 token re-rank | Cached 5 min |

PostHog LLM Observability instruments every call (cost, latency, tokens, model).

#### 8.7 Voice I/O for the chatbot (E-16)

"Ask Sensei" supports voice input *and* voice output for fully hands-free conversation, with a hard privacy posture.

- **Input — Web Speech API** (`SpeechRecognition`):
  - A microphone button in the chat drawer toggles `recognition.start()` / `stop()`. Browser asks for permission once.
  - `interimResults: true`, `continuous: false`, `lang` derived from `navigator.language` and overridable.
  - **No audio leaves the device for input** — Web Speech runs on the browser's native engine (Chrome/Edge use cloud-side, Safari uses on-device on iOS 17+; we surface a privacy disclosure modal before first use).
  - Final transcript is treated identically to a typed message — same Zod validation, same guardrails, same rate limits.
  - Push-to-talk shortcut: hold spacebar in the drawer to speak (mobile uses long-press on the mic).
- **Output — ElevenLabs (default) or Cartesia (fallback)**:
  - `/api/chat/speak` takes a streamed text response from `/api/chat`, chunked at sentence boundaries, and proxies to the TTS provider.
  - Audio is streamed back as `audio/mpeg` and played progressively via `MediaSource`/`MSE` for low TTFB.
  - Voice is a single brand-consistent neutral male voice (cloned from a 3-minute sample of the founder, with permission) — premium voices add ~$22/mo.
  - User can mute / change speed / change voice in the chat drawer settings.
- **Caching**: identical text outputs (e.g., the autoreply "Hi, I'm Sensei!") are cached as MP3 in R2 to avoid re-billing TTS for canned phrases.
- **Privacy posture**:
  - Voice transcripts are stored in `chat_messages` with a `inputModality: 'voice' | 'text'` flag and an `audioRetention: 'session' | 'persistent'` flag (default: `session`).
  - Audio output bytes are **never** persisted past the session unless the user explicitly enables "save voice messages" for accessibility reasons.
  - The Web Speech privacy disclosure ships as a one-screen modal on first use; consent is recorded in `consent_log`.
- **Cost control**: TTS calls are rate-limited to 50/IP/hr; total TTS spend hard-capped at $20/day via Vercel AI Gateway alarms.

#### 8.8 Cross-device conversation persistence (E-17)

A prospect starts a chat on mobile, finishes on desktop — the conversation continues seamlessly.

- **Identifiers** (in order of preference):
  1. Authenticated lead (rare — mostly post-booking) — `leadId`.
  2. Verified email (after the user provides one in chat or a form on the same domain) — `verifiedEmailHash`.
  3. Anonymous browser cookie (`cc_chat_session`) signed and 30-day-rolling.
- **Storage**: every message persists in `chat_messages` keyed by `conversationId`. Conversations have an `identifierType` that upgrades over time (anonymous → email → leadId).
- **Cross-device handoff**:
  - When a user provides their email in chat, we send a magic-link "Continue this conversation on any device" email via Resend.
  - Clicking the link verifies the email and merges any matching anonymous conversation rows under the same `conversationId`.
  - The chat drawer fetches `GET /api/chat/history?conversationId=…` on open and rehydrates the message list.
- **Merge rules**:
  - Conflicts (same conversationId on two devices simultaneously) resolve via last-write-wins on the server with a CRDT-flavored sequence number per device. The user sees a single linear thread.
  - Deletions propagate within 5 s via SSE on `/api/chat/stream?conversationId=…`.
- **Privacy guardrails**:
  - Anonymous → email merges require an explicit consent click.
  - DSAR delete (E-30) collapses every device's history into the canonical `conversationId` and purges in one transaction.
- **UI affordance**: a small "Resume on another device" button at the bottom of the chat drawer triggers the magic-link flow.

#### 8.9 Multi-language AI (E-18)

The audience includes Spanish-first SoCal academy owners and Portuguese-first BJJ heartland. The chatbot, audit, and search go multilingual from day one.

- **Detection**:
  - Default locale comes from the URL path (`/es/…`, `/pt/…`) or visitor's `Accept-Language`.
  - User can override via a footer language switcher (synced to `next-intl`).
  - Inside the chat drawer, the input language is auto-detected per message via the AI SDK's built-in language detection; the response matches the input language.
- **Translation strategy**:
  - **Static UI strings**: translated via professional human translation (one-time + on every release) into `apps/web/messages/{en,es,pt}.json`. No machine translation in the UI shell.
  - **AI dynamic responses**: Claude Sonnet 4.6 handles all three languages natively (no separate translation step). System prompts ship with explicit language directives.
  - **Audit reports**: generated in the lead's preferred language. The structured-output schema is language-agnostic; field values are localized.
  - **OG metadata**: per-locale OG image variants (extends E-27).
- **Locale-aware components**:
  - Combat Calendar week starts: en=Monday, es=Monday, pt=Monday (overridable per provider).
  - Date/number formatting via `Intl`.
  - SMS templates per locale.
- **Quality control**:
  - The AI prompt eval framework (E-05) includes a multilingual golden dataset — same questions in all 3 languages, expected response stays semantically equivalent.
  - Native-speaker spot-checks quarterly by hiring a one-off Upwork reviewer.
- **Search (`/api/search`)**:
  - Embeddings are language-agnostic for `text-embedding-3-small`; we still tag chunks with their authoring language for ranking ties.
  - Re-rank prompt instructs Haiku to prefer chunks in the same language as the query when scores are within 5%.
- **Programmatic SEO** (E-25) localized variants for `/es/services/jiu-jitsu-brasileno/[city]` and `/pt/services/jiu-jitsu/[city]` ship in Phase 12 (post-launch); the table schema already supports `locale` from day one.

#### 8.10 AI prompt evaluation framework (E-05)

Every prompt that ships to a user gets a regression-tested baseline so we never silently degrade.

- **Tooling**: **`promptfoo`** (CLI + GitHub Action) — chosen because it integrates with Anthropic, OpenAI, and the Vercel AI Gateway, runs in CI, supports rubric-graded eval with judge models, and produces a HTML diff report.
- **Golden datasets** (in `packages/ai/evals/`):
  - `sensei.cases.yaml` — 60 chatbot test cases covering services, pricing, booking, off-topic refusal, prompt-injection, niche-specific questions, multilingual.
  - `audit.cases.yaml` — 20 representative URLs (academy sites we picked) with expected issue categories.
  - `search-rerank.cases.yaml` — 30 queries with expected top-3 result IDs.
  - `nba.cases.yaml` (next-best-action E-20) — 25 lead snapshots with expected suggested action.
  - `thread-summary.cases.yaml` (E-21) — 12 thread fixtures with rubric for TL;DR quality.
  - `audit.multilingual.cases.yaml` — same audit URLs but inputs/expected outputs in en / es / pt.
- **Rubrics** mix deterministic checks (string contains, JSON schema validation, no-pricing-leak regex) with LLM-as-judge (Claude Sonnet rates Haiku-generated answers on a 1-5 rubric).
- **CI gates**:
  - On every PR that touches `packages/ai/`, run `promptfoo eval --max-concurrency=4` and post the diff report as a PR comment.
  - The PR fails if any test regresses below its baseline score by more than 2 points.
  - **Champion/challenger**: a "challenger" prompt is run alongside the champion every Sunday on a small live traffic slice (1%, gated by feature flag); promotion happens automatically if the challenger wins on every metric for 14 consecutive days.
- **Drift dashboard** (`/admin/ai/eval`):
  - Score-over-time charts per dataset.
  - Token-cost-per-pass charts.
  - LLM-judge agreement rate (sanity check on the judge itself).
- **Feedback loop**: dismissed next-best-action suggestions (E-20) and disliked chatbot turns are batched weekly into the dataset, with the founder reviewing additions before merge.

#### 8.11 Revenue, BYO-site, sandbox, and beacon engines (CIE-08, CIE-12, CIE-19, CIE-24, CIE-26)

The audit stops being a static report and becomes a progression of increasingly concrete proof: estimate the leak, show the likely lift, build a temporary live demo, optionally measure real traffic for 14 days.

- **Academy Revenue Leak Calculator (CIE-26)**:
  - Sits before the audit form as a lightweight calculator.
  - Inputs: average student value, monthly website visits, current monthly leads, close rate, niche, and whether online booking exists.
  - Outputs a conservative lost-monthly-revenue range caused by slow pages, weak CTAs, missing mobile booking, poor trust signals, and high form friction.
  - User can continue directly into the AI audit; entered values persist into `leads`, `audit_requests`, and `revenue_models`.
  - Guardrail: copy says "estimate" and shows assumptions; no binding financial promise.
- **Predicted Revenue Lift Modeling (CIE-08)**:
  - `packages/revenue-core` starts as deterministic heuristics using benchmark coefficients; later it can become ML-assisted once enough closed-won data exists.
  - Inputs: academy size, trial signup rate, membership close %, local pricing, bounce reduction, mobile speed improvement, CTA interaction rate, SEO opportunity, beacon data if present.
  - Output:
    ```json
    {
      "projectedMonthlyLift": "$4,200-$8,900",
      "estimatedTrialIncrease": "+31%",
      "estimatedMobileConversionLift": "+48%",
      "confidenceScore": 0.78
    }
    ```
  - Surfaces in audits, case studies, booking flow, and CRM lead records.
  - Every output stores assumptions and confidence so sales follow-up can explain the math.
- **BYO-Site Comparator (CIE-19)**:
  - When a prospect submits their URL, the audit worker can create a temporary snapshot pair:
    - `old-byo-{hash}`: static-mirrored capture of their current site served as live HTML.
    - `new-byo-{hash}`: templated redesign using Combat Conversions tokens/components, populated from the audit's structured summary.
  - Both deploy to Cloudflare Pages preview projects with short TTL and correct frame headers.
  - `/audit/[id]` can render the same Phase 6 comparator with their own temporary old/new pair.
  - This respects C-1/C-2: both sides are live HTML iframes, not screenshots or videos.
  - Feature-flagged until the generated side consistently clears legal, quality, and performance checks.
- **Client Simulation Sandbox (CIE-12)**:
  - `/sandbox/[id]` lets a qualified prospect explore hypothetical variants: kids-class-focused hero, MMA vs BJJ offer angle, schedule layout, intro-offer flow, CTA hierarchy, section ordering.
  - The system generates temporary HTML variants, deploys them to expiring Cloudflare preview URLs, and estimates impact using `revenue-core`.
  - User interactions become CRM activities and can be turned into proposal sections.
  - Sandbox is limited to scoped components, not arbitrary site generation; it cannot publish without admin review.
- **Live Audit Beacon (CIE-24)**:
  - Optional one-line script hosted at `https://beacon.combatconversions.com/b.js`.
  - 14-day collection window captures real Core Web Vitals, route-level bounce proxy, scroll depth, CTA click-through, mobile/desktop split, and time-on-page.
  - Events go to Cloudflare Worker → `beacon_events`; daily rollups feed `beacon_reports`.
  - Final report compares the academy against Dojo Pulse and Martial Arts Benchmark Index values and produces a personalized ROI report.
  - Installing the beacon adds `+40` lead-score points because it is a high-intent action.
  - Privacy: no keystroke logging, no session replay by default, no cross-site identity graph, and a public uninstall instruction in the report.

**Acceptance criteria for Phase 8**

- [ ] Ask Sensei chatbot streams responses, refuses off-topic prompts, calls `searchProjects` correctly.
- [ ] Approval gate fires when chatbot tries to `bookCall` or `submitLead`.
- [ ] Submitting an audit produces a complete results page within 3 minutes.
- [ ] Cmd+K returns relevant projects for "BJJ academy intro offer."
- [ ] Daily AI cost alert triggers at $25 (verified by faking traffic).
- [ ] PostHog LLM dashboard shows token cost per feature.
- [ ] Voice input transcribes a spoken question correctly; voice output streams within 800 ms of first sentence.
- [ ] Magic-link cross-device handoff merges anonymous + email-verified conversations without duplicate messages.
- [ ] Sending the chatbot a Spanish prompt yields a Spanish response; same for Portuguese.
- [ ] `promptfoo` CI job fails when a test regresses ≥ 2 points; passes on a green baseline.
- [ ] Champion/challenger framework feature flag is functional in PostHog.
- [ ] Revenue Leak Calculator persists assumptions and produces a conservative estimate with visible confidence notes.
- [ ] Predicted Revenue Lift model returns JSON with low/high lift, trial increase, mobile conversion lift, and confidence for a sample audit.
- [ ] BYO-Site comparator can generate and render a temporary old/new live HTML pair for a test URL behind a feature flag.
- [ ] Simulation Sandbox creates at least two temporary variants and records chosen preferences into CRM activities.
- [ ] Live Audit Beacon receives real-browser events, rolls up a 24-hour report, and can produce a 14-day ROI report fixture.

---

### PHASE 9 — Performance, SEO, Accessibility & Security Hardening

**Goal:** Lighthouse perfect-or-near-perfect across all public pages. WCAG 2.2 AA. Security headers locked. Pen-test ready.

#### 9.1 Performance

- Lighthouse CI budget gate in CI:
  ```js
  // lighthouserc.cjs
  module.exports = {
    ci: {
      assert: {
        assertions: {
          'categories:performance': ['error', { minScore: 0.92 }],
          'categories:accessibility': ['error', { minScore: 0.95 }],
          'categories:best-practices': ['error', { minScore: 0.95 }],
          'categories:seo': ['error', { minScore: 0.95 }],
          'first-contentful-paint': ['error', { maxNumericValue: 1500 }],
          'interactive': ['error', { maxNumericValue: 3000 }],
          'cumulative-layout-shift': ['error', { maxNumericValue: 0.05 }],
          'total-blocking-time': ['error', { maxNumericValue: 200 }],
        },
      },
    },
  };
  ```
- Images: AVIF first; Cloudflare Images responsive `srcset`; `<Image priority>` on hero only.
- Fonts: subset to Latin; variable font (one file, many weights); `font-display: swap`.
- JS budget: <100 KB gzip on `/`; <180 KB on `/work/[slug]` (the comparator).
- Speculation Rules: prerender the next likely case study on hover.
- `use cache` directive on Payload data fetches (revalidated by tag from CMS hooks).
- Critical CSS auto-inlined by Next 16.

#### 9.2 SEO

- `next-sitemap` for sitemap + robots.
- JSON-LD via `schema-dts` on every page:
  - `ProfessionalService` on home/about with `address`, `geo`, `areaServed: "San Diego County"`, `priceRange`, `aggregateRating`.
  - `Person` for founder.
  - `CreativeWork` for each case study.
  - `Service` for each niche page.
  - `FAQPage` for FAQ sections.
  - `BreadcrumbList` on all pages.
- Open Graph + Twitter Card on every route.
- Internal linking strategy: every case study links to 3 related case studies, the niche service page, the process page, and the contact CTA.

#### 9.3 Accessibility

- WCAG 2.2 AA compliance.
- Manual audit with VoiceOver, NVDA, axe, pa11y.
- Color-contrast all ≥ 4.5:1.
- Focus states visible everywhere.
- Skip link "Skip to main content."
- Reduced-motion respected (`prefers-reduced-motion: reduce` disables Lenis, GSAP timelines, R3F animations).
- All form errors associated via `aria-describedby`.
- All iframes have `title`.
- Language attribute on `<html>`.

#### 9.4 Security headers

`apps/web/middleware.ts` injects:
```
Content-Security-Policy: default-src 'self'; script-src 'self' 'wasm-unsafe-eval' https://app.posthog.com https://challenges.cloudflare.com; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: https://cdn.combatconversions.online; font-src 'self'; connect-src 'self' https://app.posthog.com https://eu-assets.i.posthog.com wss: https://api.anthropic.com https://api.openai.com; frame-src 'self' https://*.combatconversions.online https://challenges.cloudflare.com; frame-ancestors 'self'; base-uri 'self'; form-action 'self'; object-src 'none'; upgrade-insecure-requests;
Strict-Transport-Security: max-age=63072000; includeSubDomains; preload
X-Content-Type-Options: nosniff
Referrer-Policy: strict-origin-when-cross-origin
Permissions-Policy: geolocation=(), camera=(), microphone=(), interest-cohort=()
X-Frame-Options: DENY (note: superseded by CSP frame-ancestors but kept for legacy)
```

#### 9.5 Auth hardening

- Payload login: Cloudflare Turnstile + Upstash Ratelimit (5 attempts / 15 min / IP).
- Lockout for 30 min after 5 failures.
- 2FA TOTP for the admin user.
- Session cookies: `HttpOnly`, `Secure`, `SameSite=Lax`, 7-day expiry.
- `/admin` IP allow-list via middleware (your home/office/VPN IPs only) — overrideable via a magic link to email.
- All Payload writes audited to a `audit_log` collection.

#### 9.6 Form security

- Cloudflare Turnstile on every public form.
- Honeypot field (hidden `<input name="company_url">`) — submissions from non-human bots get silently dropped.
- Zod validation server-side.
- Rate limit per IP and per email.

#### 9.7 Webhook signature verification

- `/api/webhooks/github`: HMAC-SHA256 with `GITHUB_WEBHOOK_SECRET`.
- `/api/webhooks/resend`: HMAC verification of inbound email events.
- All webhooks reject unsigned requests within 10ms (timing-safe compare).

#### 9.8 Dependency hygiene

- Dependabot weekly PRs.
- GitHub Advanced Security with secret scanning.
- `pnpm audit` step in CI; PRs failing on high-severity advisories.
- Quarterly review of Payload + Next + AI SDK upgrades.

#### 9.9 Privacy

- Cookieless PostHog by default; cookie banner only after consent (Vercel Edge Config–driven for A/B).
- "Do Not Sell My Info" footer link (CCPA).
- Privacy policy + Terms of Service pages.
- DSAR self-service: lead can request data deletion via a tokenized link in any email.

#### 9.10 PWA, offline mode, push notifications (E-22)

The site installs as a PWA, works offline for previously-viewed case studies, and delivers booking reminders via Web Push.

- **Manifest** (`apps/web/app/manifest.ts`):
  - `name: "Combat Conversions"`, `short_name: "Combat"`, `display: "standalone"`, themed for both light and dark, maskable icons in 192/512 + monochrome for adaptive icons.
  - `share_target` so visitors can share a URL into the app from the OS share sheet (lands on `/audit?url=…`).
- **Install prompt UX**:
  - Captured `BeforeInstallPromptEvent` is gated by a heuristic ("≥ 2 visits OR ≥ 90 s on a case study OR booking confirmed"); prompt is exposed via a discreet header button rather than a popup.
  - On iOS we fall back to an "Add to Home Screen" instructional sheet.
- **Offline mode**:
  - Service Worker caches the last 5 visited case studies' shells (HTML + critical CSS + fonts) for 7 days.
  - The home page is precached.
  - The booking calendar route shows a friendly "Reconnect to book" interstitial when offline.
  - Comparator iframes are *not* cached offline (impossible to predict which snapshots are needed) but a clear "this experience requires connectivity" placeholder renders.
- **Web Push**:
  - VAPID keys provisioned at deploy; subscriptions stored in `push_subscriptions` (id, leadId, endpoint, p256dh, auth, userAgent, createdAt).
  - Triggered notifications:
    - Booking 24-hour reminder.
    - Booking 1-hour reminder.
    - Audit completed (when the lead's audit finishes asynchronously).
    - Cross-device chat resumed from another device (E-17 hook).
  - Default opt-in flow: a tasteful in-app prompt on the booking confirmation page only — never a top-of-page nag.
  - Unsubscribe via OS controls and via the booking detail page link.
  - Server: `web-push` library on a Cloudflare Worker; payloads signed with VAPID.
- **iOS specifics**: PWA push works on iOS 16.4+ only after install; we feature-detect and surface "Install to receive reminders" copy where appropriate.

#### 9.11 Edge caching strategy matrix (E-23)

A documented per-route TTL/SWR matrix replaces ad-hoc caching decisions.

| Route pattern | Cache layer | `s-maxage` | `stale-while-revalidate` | Surrogate-Key tags | Invalidation trigger |
|---|---|---|---|---|---|
| `/` | Cloudflare Pages | 60 s | 86400 | `home,projects-list` | `revalidateTag('home')` on any `projects.afterChange` |
| `/work` | Cloudflare Pages | 60 s | 86400 | `projects-list` | same |
| `/work/[slug]` | Cloudflare Pages | 300 s | 86400 | `project:{slug}` | `projects.afterChange` for that slug |
| `/services/[niche]` | Cloudflare Pages | 600 s | 604800 | `niche:{niche}` | content edit in Payload |
| `/services/[niche]/[city]` (E-25) | Cloudflare Pages | 1800 s | 604800 | `programmatic:{niche}:{city}` | content edit |
| `/journal` | Cloudflare Pages | 300 s | 86400 | `journal-list` | `journal.afterChange` |
| `/journal/[slug]` | Cloudflare Pages | 600 s | 604800 | `journal:{slug}` | same |
| `/process`, `/about`, `/contact` | Cloudflare Pages | 1800 s | 604800 | `static-pages` | rare manual revalidate |
| `/book/[…]` | edge, no cache | 0 | 0 | — | — |
| `/audit/[id]` | edge | 30 s | 300 | `audit:{id}` | webhook on completion |
| `/admin/*` | no cache | 0 | 0 | — | — |
| `/api/og/*` | Cloudflare Images / Pages | 2592000 (30 d) | 2592000 | `og:{slug}:{platform}` | content edit |
| `/api/search` | Cloudflare Workers (KV) | 60 s per query hash | — | — | LRU |
| `/api/bookings/availability` | private cache only | 10 s | — | — | SSE event |

- **Surrogate keys**: emitted via `Cache-Tag` header (Cloudflare Enterprise feature emulated via Cloudflare Workers Cache API + tag index in KV). On Payload `afterChange` we call `purgeByTag(tag)`.
- **`use cache` directive (Next 16)**: every static-leaning RSC fetcher uses `use cache` with explicit tag(s). The matrix above is the single source of truth for tags.
- **Cache hierarchy** (top to bottom): browser HTTP cache → Cloudflare edge cache → Cache Components (Next 16) → Drizzle query → Postgres. Each layer documents its TTL.
- **Health endpoint**: `/api/cache/stats` (admin-only) shows hit rates per surrogate key.

#### 9.12 Service Worker with Workbox (E-24)

The Service Worker is generated and managed by **Workbox** (Google's PWA toolkit) — the only allowed SW in the project.

- **Build integration**: `injectManifest` strategy via `workbox-build` runs as a post-`next build` step, scoped to `apps/web/public/sw.js`.
- **Routes**:
  - **Precache**: the manifest, fonts, brand SVGs, the home shell.
  - **Runtime — Cloudflare Images**: `StaleWhileRevalidate` with 30-day expiry.
  - **Runtime — `/api/search`**: `NetworkFirst` 3 s timeout → fallback to cache.
  - **Runtime — `/work/[slug]`**: `NetworkFirst` 5 s → fallback to cache (last 5 visited).
  - **Runtime — `/api/bookings/*`**: `NetworkOnly` (never cached, never offline-served).
  - **Runtime — `/admin/*`**: `NetworkOnly`.
- **Background sync**: form submissions made while offline (lead capture, audit submission) are queued via Workbox `BackgroundSyncPlugin` and replayed when connectivity returns. UI shows "Will send when you're back online."
- **Asset versioning**:
  - Workbox precache uses content-hashed URLs (Next.js already emits these for JS/CSS).
  - On every deploy a `__WB_MANIFEST` is regenerated; old caches are deleted via `workbox.expiration`.
  - A minimal `version` API endpoint returns the current build SHA; the SW polls every 15 minutes and prompts the user to refresh when a new version exists ("New version available — refresh").
- **Push handler**: ties into E-22; payload schema validated with Zod before display.
- **Privacy**: SW logs *nothing* to analytics. Failure modes degrade gracefully (no SW = the site still works perfectly).

#### 9.13 CSP nonce-based hardening (E-28)

We retire `'unsafe-inline'` from `script-src` and `style-src` and replace it with per-request nonces.

- **Middleware** (`apps/web/middleware.ts`) generates a 16-byte random nonce per request and:
  - Sets it on `request.headers` so RSC and Route Handlers can read it via `headers()` and `getNonce()`.
  - Includes it in the CSP header: `script-src 'self' 'nonce-{nonce}' 'strict-dynamic'; style-src 'self' 'nonce-{nonce}'; …`.
- **Next.js inline scripts**: Next 16's RSC streaming emits inline `<script>` tags for hydration; these accept a `nonce` prop on `<Html nonce={nonce}>` (or via `nextScriptNonce` config). Wired in `app/layout.tsx`.
- **Third-party allow-list**: PostHog and Cloudflare Turnstile receive their own SHA-256 hashes precomputed at build time (preferred over loose host allow-listing).
- **Inline styles**: Tailwind 4 emits a static stylesheet, so we use no `style="…"` attributes in app code. Where Motion/GSAP must apply runtime styles, we use the nonce'd `<style>` tag fallback or the CSSOM API (which CSP allows).
- **CSP report-only → enforce migration**: ship `Content-Security-Policy-Report-Only` with `report-uri /api/csp-report` for 7 days, fix the few violations that surface, then flip to enforcing.
- **`Trusted-Types` header** added: `Trusted-Types: default; require-trusted-types-for 'script';`. We adopt the **`dompurify`** Trusted-Types policy in any place that ever inserts HTML (Lexical → HTML rendering for journal posts).
- **`script-src` is `strict-dynamic`** so we don't have to maintain a host allow-list — only nonced scripts can spawn other scripts.

#### 9.14 Supply-chain hardening (E-29 finalized)

The Phase 1 baseline (§1.12) is upgraded to a fully attested, network-egress-restricted CI pipeline.

- **SLSA Level 3 build provenance** via `slsa-github-generator` — every release artifact carries a verifiable provenance attestation (build system, source repo, builder identity, hashed inputs).
- **Sigstore artifact attestation**: `cosign attest --predicate ./provenance.json --type slsaprovenance ./artifact.tgz`. Verification step before deploy uses the public Sigstore Rekor transparency log.
- **Network-egress allow-list in CI**: GitHub Actions runners are pinned to a self-hosted runner pool (or use [`step-security/harden-runner`](https://github.com/step-security/harden-runner) policy in audit-then-block mode) that allow-lists only the registries we depend on (`registry.npmjs.org`, `ghcr.io`, `r2.cloudflarestorage.com`, our Neon/Upstash/Cloudflare API endpoints, `api.anthropic.com`, `api.openai.com`). Any other outbound call fails the build — blocks dependency-confusion / postinstall-script exfiltration.
- **`npm install --ignore-scripts` by default**: lifecycle scripts only run for an explicit allow-list (`@cloudflare/wrangler`, `sharp`, `playwright`); enforced in `pnpm` config.
- **Lockfile signing**: lockfile SHA committed alongside a Sigstore signature; CI verifies before install.
- **SBOM** (CycloneDX format) generated per release, stored in R2 (`compliance/sbom/{git-sha}.cdx.json`), signed with Sigstore, listed in a `RELEASES.md` index.
- **Renovate / Dependabot configured to auto-merge patch + minor only when**: tests pass + no Socket.dev advisory + Snyk clean + license compatible. Major versions always require human review.
- **Quarterly threat-model review** documented in `docs/security/threat-model-{date}.md` using STRIDE.
- **Browser extension policy**: the founder's working browser is a hardened profile with extension allow-list documented in `docs/security/dev-environment.md`.

#### 9.15 GDPR / CCPA / COPPA compliance + DSAR portal (E-30)

Full compliance for an audience that includes EU referrals (some BJJ traffic comes from Europe), California residents (CCPA), and minors enrolled in academy kids' programs (COPPA).

- **Lawful basis** registry (`docs/compliance/lawful-basis.md`): every data type has a documented basis (consent, contract, legitimate interest, legal obligation).
- **Data residency posture**:
  - Postgres: Neon US-East primary with optional read replica; for EU traffic a future EU-based Neon branch is documented (deferred to growth).
  - Cloudflare R2: bucket region pinned to `WNAM` (Western North America); a parallel EU bucket is provisioned at the first EU enterprise lead.
  - PostHog: EU project endpoint used for any visitor with `ip-country=EU`; routing happens at the edge based on `cf-ipcountry` header.
- **Cookie banner**:
  - Built on a custom component (no SaaS); category-scoped consent (`strictly-necessary`, `analytics`, `recordings`, `chat-persistence`, `marketing`).
  - Default cookieless on first load — analytics fire only after `analytics` consent.
  - `Comparator session recording` (E-14) is gated behind explicit `recordings` consent.
  - Consent decisions stored in `consent_log` (id, sessionId, leadId?, timestamp, ip-hash, scope, decision).
- **DSAR self-service portal** (`/privacy/data-request`):
  - Identifies the user via email magic-link verification (Resend).
  - Three actions: **Export my data** (zip of every row containing the email or sessionId, signed download link valid 24h), **Delete my data** (purges across `leads`, `activities`, `chat_messages`, `email_threads`, `sms_threads`, `comparator_annotations`, `rrweb` chunks, `consent_log` excepting required retention), **Restrict processing** (sets a flag that gates any future automation).
  - All requests fulfilled within 30 days by SLA, fully automated (no manual steps).
  - Audit row written to `dsar_requests` for legal record-keeping.
- **Right to data portability**: export is in machine-readable JSON; per-table CSVs zipped together.
- **CCPA "Do Not Sell" link**: footer, persistent.
- **COPPA**:
  - Combat Conversions never collects information from children under 13 directly.
  - Where bookings reference kids' programs (e.g., "Kids Karate Class"), the booking form requires acknowledgement that the booker is the parent/guardian and that the child's information will be stored by the academy, not us.
  - For any future feature where minors interact directly (none in scope through Phase 10), parental verification flow is documented.
- **Age-gating** for kids'-class booking variants:
  - The booking form has an explicit "I am the parent/guardian of the participant" checkbox (required).
  - Participant first name is collected; participant last name and DOB are *not* — we minimize.
- **Data retention policy** (`docs/compliance/retention.md`):
  - Leads: 24 months from last activity, then archived for 12 months, then purged.
  - rrweb recordings: 90 days unless pinned.
  - Chat messages: 18 months.
  - Bookings: 7 years (tax record requirement).
  - Audit requests: 12 months unless converted to a lead, then 24 months.
  - Cron job `scripts/retention-sweep.ts` runs nightly.
- **DPA template** (`docs/compliance/dpa-template.md`) for any EU sub-processor.
- **Privacy Policy & ToS** drafted with `iubenda` template + lawyer review (one-time legal cost ~$300, documented in cost model addenda).
- **Audit log of every privacy action** in `privacy_audit_log` immutable table (append-only via Postgres trigger).

#### 9.16 Edge and session personalization (CIE-04, CIE-16, CIE-21, CIE-23)

Personalization stays lightweight, privacy-respecting, and cacheable. It rewrites approved slots and ordering, not arbitrary page structure.

- **Cloudflare Worker edge personalization (CIE-04)**:
  - Middleware inspects `cf.country`, `cf.region`, `cf.colo`, UTM params, referrer, campaign cookie, and niche cookie.
  - Worker chooses a `personalizationContext` and sets request headers/cookies for Next.js or uses HTMLRewriter on pre-approved slots.
  - Supported slots:
    - homepage hero subheadline.
    - featured comparator order.
    - testimonial order.
    - audit CTA framing.
    - benchmark callout by niche/region.
  - Variants are cache-keyed and tagged so they do not destroy edge hit rate.
- **Sensei's Shadow passive personalization (CIE-16)**:
  - Uses anonymous session behavior: pages visited, niche filters, comparator interactions, pricing interest, audit reopen, and chatbot topic.
  - No login required and no cross-site tracking.
  - Examples:
    - BJJ-heavy visitor sees BJJ service proof first.
    - Visitor who uses scrubber mode gets "See more interactive comparisons."
    - Pricing-page linger opens a non-modal chat hint after 20 s.
  - Session-scoped values expire after 30 days or immediately on privacy reset.
- **Homepage niche variant (CIE-21)**:
  - Specific rule set for `/`: referrer + geo + `cc_niche` drives hero subheadline and featured-comparator order only.
  - BJJ forum traffic gets BJJ proof; Krav Maga subreddit traffic gets Krav proof; San Diego traffic gets San Diego copy.
  - Every variant is represented as data in Payload, not hard-coded string replacement.
- **Intent-score progressive disclosure (CIE-23)**:
  - Client-side session score drives CTA escalation:
    - `0-20`: silent.
    - `21-40`: soft Cmd+K / Ask Sensei hint.
    - `41-69`: inline non-modal audit offer.
    - `70+`: one-time exit-intent or same-week-call CTA, prefilled with likely niche.
  - Score increments are deterministic and capped to prevent one event from forcing aggressive UX.
  - Server mirrors threshold crossings into `activities` only after consent/lead identification allows it.
- **Privacy and compliance**:
  - No sensitive categories, no minors targeting, no sale/share of data.
  - DSAR export includes personalization assignments and intent thresholds tied to a lead.
  - "Reset personalization" footer action clears session keys and variant cookies.

**Acceptance criteria for Phase 9**

- [ ] Lighthouse CI passes the budget on every PR.
- [ ] axe-core CLI reports zero violations on all public pages.
- [ ] securityheaders.com gives an A grade.
- [ ] CSP report-only mode for 1 week reveals zero violations from real traffic.
- [ ] 2FA login required on `/admin`.
- [ ] All forms verified with Turnstile.
- [ ] PWA install prompt fires on a 2nd visit; site works offline for the home and 5 most-recently-visited case studies.
- [ ] Booking confirmed → 24h Web Push reminder fires on a real device.
- [ ] Edge cache matrix is wired; manually editing a project bumps `project:{slug}` tag and the page reflects within 2 s.
- [ ] CSP enforced (no `unsafe-inline`); no real-traffic violations after 1-week report-only soak.
- [ ] SLSA L3 provenance attestation generated and verified before deploy.
- [ ] Network-egress allow-list blocks an introduced "phone-home" dependency in a test PR.
- [ ] DSAR export and delete flows complete end-to-end with audit log entries.
- [ ] Cookie banner correctly gates rrweb capture and analytics; consent decisions log to `consent_log`.
- [ ] Edge Worker rewrites only approved personalization slots and preserves cache hit-rate targets.
- [ ] Sensei's Shadow can personalize a returning BJJ visitor without login or PII.
- [ ] Intent-score thresholds trigger the correct hint/banner/modal states and respect "Reset personalization."

---

### PHASE 10 — Launch, Observability, Continuous Iteration & Scale-Out

**Goal:** Public launch. Paid traffic friendly. Measurable funnels. A/B-experimentation infra. Backlink campaign in motion. 50 snapshots deployed. Owner has a reliable inbox of leads.

#### 10.1 Launch checklist (D-7 to D-day)

- [ ] All 25+ projects entered in Payload with both old and new live snapshots deployed.
- [ ] Combat Calendar fully functional with Founder availability set Mon–Fri 09:00–18:00 PT.
- [ ] Combat CRM dashboard greenfield, with a single test lead end-to-end.
- [ ] Resend domain verified; SPF/DKIM/DMARC at 100% pass.
- [ ] Cloudflare Turnstile on every form.
- [ ] PostHog feature flags created: `comparator-default-mode`, `hero-copy-variant`, `cta-color-variant`.
- [ ] Sentry release tagged.
- [ ] Better Stack monitors all 50+ snapshot subdomains every 3 minutes.
- [ ] Checkly synthetic tests: lead form, audit submission, booking happy path.
- [ ] Sitemap submitted to Google Search Console + Bing Webmaster Tools.
- [ ] Robots.txt verified.
- [ ] OG images verified on Twitter/Slack/LinkedIn.
- [ ] Privacy & ToS pages live.
- [ ] Cookie banner copy reviewed.
- [ ] All env vars synced via Doppler to Cloudflare Pages.
- [ ] DB backups: Neon point-in-time recovery enabled (Launch tier).
- [ ] Snapshot repos all tagged `v1.0.0`.

#### 10.2 Distribution & backlinks

- Submit to Awwwards, Land-book, Httpster, Lapa Ninja, SiteInspire, Godly with the comparator front-and-center.
- Outreach to Jiu-Jitsu Times, BJJ Heroes, MMA Mania, Black Belt Magazine, FIGHT! Magazine — pitch case studies as guest content.
- Run a "Free Audit Friday" Twitter/Threads thread; tag academies; post audit links.
- List on Clutch, DesignRush, Manifest, Yelp (Web Design category).
- Local SEO: Google Business Profile for San Diego with NAP citations.
- HARO/Connectively replies on small-business website topics weekly.
- Newsletter: monthly "performance teardown" of a public martial-arts site.

#### 10.3 Analytics & experimentation

PostHog dashboards (build in their UI):
- **Acquisition**: visits by source/medium, top referrers, geographic heatmap.
- **Engagement**: comparator drag rate, scroll depth, time on page.
- **Conversion funnel**: landing → comparator → CTA → form → call_booked.
- **AI feature usage**: chatbot sessions, audit submissions, search queries.
- **CRM**: lead score distribution, time-to-first-touch, win rate by source.

A/B tests via PostHog feature flags:
- **Hero copy** (3 variants).
- **Primary CTA wording** ("Book a Free Audit Call" vs "Get My Audit" vs "Talk to a Specialist").
- **Comparator default mode** (split vs scrubber).
- **Lead form length** (short 3-field vs long 7-field).

#### 10.4 Continuous iteration cadence

| Cadence | Activity |
|---|---|
| Daily | Inbox triage in Combat CRM; reply to hot leads within 1 hour. |
| Weekly | Review PostHog funnels; pick one experiment to ship. |
| Bi-weekly | Add one journal article. |
| Monthly | Add one new case study (deploy old + new snapshots; update Payload). |
| Quarterly | Major design refresh; re-run AI prompt evals; bump dependencies. |
| Annually | Full security audit; pen-test. |

#### 10.5 Scaling triggers

- **Neon Launch tier** ($19/mo) at 1k leads/month or 0.5 GB DB usage.
- **Cloudinary Plus** if Cloudflare Images runs into transform caps (we don't expect this).
- **Vercel Pro** *only* if we ever migrate off Cloudflare Pages (not planned).
- **Anthropic billing** scales with audit volume; enable a $200/mo soft cap and alert at $150.
- **Hire a designer/editor**: when monthly revenue exceeds 3× operating cost, add a part-time editor with the `editor` Payload role.

#### 10.6 Backups & disaster recovery

- Neon: PITR enabled (7-day retention on Launch tier).
- R2: lifecycle rule duplicating to a `backups/` prefix in a separate bucket nightly.
- Payload: nightly `payload export` to a backup R2 bucket (encrypted).
- DR runbook: documented in `docs/disaster-recovery.md` with RPO 1h, RTO 4h.

#### 10.7 Open-source posture

- Snapshot repos can stay private (they contain client work); the main app stays private.
- `packages/booking-core` — open-sourceable down the road as "Combat Calendar" ($0 marketing kit). Decide post-launch.

#### 10.8 Long-term roadmap (post-Phase 10)

- **Phase 11 (planned)**: Self-service academy member portal (white-labeled SaaS for past clients to manage their own bookings/members on top of Combat Conversions infra).
- ~~**Phase 12 (planned)**: Multi-locale (Spanish-first for SoCal market), Portuguese (BJJ heartland).~~ **Promoted into Phase 8 via E-18.** Phase 12 instead delivers the **localized programmatic SEO matrix** (`/es/services/…`, `/pt/services/…`) once the English matrix has 30 days of search-console signal.
- **Phase 13 (planned)**: Mobile-app companion for academy owners (React Native + Expo).

#### 10.9 Snapshot operations and scope governor (CIE-06, CIE-27, CIE-30)

Phase 10 turns the system into a repeatable operation rather than a fragile one-off portfolio.

- **Payload Admin Onboarding Wizard for Snapshots (CIE-06)**:
  - Custom Payload admin view: `/admin/onboard-project`.
  - Inputs: client name, niche, location, old URL, new repo URL or static export upload, target version labels, testimonial status, and launch visibility.
  - Automated steps:
    1. Create Cloudflare Pages projects via Wrangler API.
    2. Provision custom domains and DNS.
    3. Scaffold GitHub snapshot repos with `_headers`, bridge injection, deploy action, and README.
    4. Seed `projects`, `project_versions`, and starter `highlight_moments`.
    5. Trigger initial deploy hooks.
    6. Run snapshot health checks and performance delta baseline.
  - Step log writes to `snapshot_onboarding_runs`; failures are resumable per step.
  - A future editor/VA can run it without Cloudflare dashboard access.
- **Snapshot Resilience Layer (CIE-27)**:
  - Every snapshot pair tracks primary URL, secondary static mirror URL, last-known-good deployment hash, bridge schema hash, dependency integrity report, and demo-readiness status.
  - Pre-demo command `pnpm demo:check --project {slug}` verifies:
    - HTTP 200 and TLS.
    - CSP `frame-ancestors` allows only Combat Conversions.
    - iframe can load inside `/work/[slug]`.
    - scroll-sync bridge responds.
    - mobile viewport does not overflow.
    - performance delta pipeline can still reach the URL.
  - Admin shows a traffic-light "Demo Ready" badge with exact remediation links.
  - Public fallback can pin to last-known-good deployment, but never replaces the comparator with video or screenshots.
- **Solo-Dev Scope Governor (CIE-30)**:
  - `phase_scope_budgets` table and `docs/scope-governor.md` define for each phase:
    - max implementation days.
    - must-ship deliverables.
    - optional stretch items.
    - explicit kill/defer criteria.
    - revenue dependency.
  - Every CIE feature gets:
    - **MVP**: smallest version that proves value.
    - **Stretch**: post-launch enhancement if the MVP works.
    - **Kill criteria**: usage, complexity, cost, or delay threshold that moves it to backlog.
  - Weekly cadence includes a 30-minute scope review before choosing new work.
  - Any item outside the active phase requires editing this file or `docs/scope-governor.md`; no silent expansion.

**Acceptance criteria for Phase 10**

- [ ] Launch announcement posted; first paid traffic landing on `combatconversions.online`.
- [ ] At least one inbound lead in the CRM within 7 days of launch.
- [ ] All 50 snapshot URLs respond 200 OK on Better Stack.
- [ ] PostHog funnels populated with 7 days of real traffic.
- [ ] First A/B test launched.
- [ ] DR runbook exercised in a tabletop drill.
- [ ] Onboarding wizard provisions a demo old/new snapshot pair, seeds Payload, and runs initial deploy + health checks without manual Cloudflare dashboard work.
- [ ] `pnpm demo:check --project demo` reports frameability, bridge status, mobile viewport, last-known-good hash, and performance delta status.
- [ ] Scope governor exists for all 10 phases and lists MVP, stretch, and kill criteria for every CIE item.

---

## 8. CROSS-CUTTING CONCERNS

### 8.1 Time zones (everywhere)

- DB: `TIMESTAMPTZ` only. ESLint custom rule disallows `timestamp({ withTimezone: false })`.
- App: `Temporal.ZonedDateTime` polyfill where Temporal isn't yet native.
- Display: `Intl.DateTimeFormat(locale, options)` keyed on the viewer's tz.
- Storage of viewer tz: collected on first form interaction (`Intl.DateTimeFormat().resolvedOptions().timeZone`), saved with `leads.customerTimezone`.

### 8.2 Localization (i18n) — promoted by E-18

- `next-intl` set up with `en-US` as default; **`es-MX` and `pt-BR` ship in Phase 8 alongside E-18**, not deferred.
- All UI copy lives in `apps/web/messages/{en,es,pt}.json` — human-translated, no machine translation in the shell.
- Dynamic AI responses are produced natively in the user's language by Claude Sonnet 4.6 (no separate translation step).
- Combat Calendar, audit reports, email templates, SMS templates, and OG images all localize per-locale.
- Programmatic SEO (E-25) supports `locale` from day one in its schema; localized matrix pages (`/es/services/jiu-jitsu-brasileno/[city]`, `/pt/services/jiu-jitsu/[city]`) are gated behind a publication ramp.
- Date/number formatting via `Intl.DateTimeFormat` / `Intl.NumberFormat`, locale-aware throughout.

### 8.3 Logging

- Server-side: Sentry breadcrumbs + structured `console.log` (JSON) on Cloudflare Workers.
- Client-side: PostHog captures + Sentry errors.
- No `console.log('debug')` in production code (ESLint warns).

### 8.4 Feature flags

- PostHog feature flags for client-side toggles.
- Cloudflare Edge Config (KV) for server-side flags requiring sub-ms reads.
- Naming convention: `feature.{phase}.{name}` (e.g., `feature.10.audit-mockup-image`).

### 8.5 Secrets rotation

- Quarterly rotation of: Payload secret, JWT secrets, GitHub webhook secret, AI provider keys, Resend key.
- Documented rotation runbook.

### 8.6 Accessibility maintenance

- axe-core in CI on all public routes.
- Manual VoiceOver pass per release.

### 8.7 Solo-dev scope governor (CIE-30)

The conversion-intelligence layer is powerful enough to create execution risk. The governor keeps it shippable.

| Phase | Max focused dev budget | Must ship | Stretch only if under budget | Kill/defer trigger |
|---|---:|---|---|---|
| Phase 1 | 5 days | repo, deploy, observability, security baseline | extra local DX polish | Cloudflare/Payload spike exceeds 1 day |
| Phase 2 | 7 days | schema, Payload collections, migrations, CIE tables | admin niceties | migration safety or exclusion constraint not green |
| Phase 3 | 5 days | design tokens, UI primitives, CIE primitives | decorative motion | Lighthouse / a11y budget slips |
| Phase 4 | 8 days | single-provider booking, timezone-safe slots, soft-holds, confirmations | advanced rescheduling polish | double-book or soft-hold race remains |
| Phase 5 | 8 days | CRM, scoring, belt mapping, intent timeline | full autonomous proposal drafting | lead capture or email threading unstable |
| Phase 6 | 10 days | live comparator, bridge, deltas, telemetry, proof overlays | saliency polish and timeline variants | iframe reliability below demo standard |
| Phase 7 | 8 days | routes, case studies, guided tours, similar rails, Dojo Pulse | broad benchmark publishing | content quality or SEO review queue backs up |
| Phase 8 | 10 days | audit, chatbot, revenue leak, revenue model, BYO feature flag | simulation sandbox polish | AI cost/quality gates fail |
| Phase 9 | 7 days | performance, security, PWA, personalization guardrails | additional personalization variants | privacy or CSP risk remains |
| Phase 10 | 5 days | launch, dashboards, onboarding wizard MVP, demo checks | automating every edge case | launch date or lead path at risk |

- **MVP rule**: each enhancement ships first as the narrowest version that proves conversion value.
- **Stretch rule**: stretch work only starts after the phase's must-ship acceptance criteria are green.
- **Kill rule**: if an enhancement threatens the revenue path, it moves to the post-launch backlog with a written reason.
- **Review rule**: weekly review updates `phase_scope_budgets` and notes actual days spent.
- **No hidden backlog**: if an enhancement is deferred, the CIE index row remains and its status/phase changes; it is never silently removed.

### 8.8 Testing strategy pyramid (E-02, E-03, E-04)

A formal pyramid replaces ad-hoc test placement.

| Layer | Tooling | Scope | CI gate |
|---|---|---|---|
| Unit | **Vitest** | Pure functions in `packages/booking-core`, `packages/crm-core`, `packages/ai`, `packages/comparator-protocol` | Coverage ≥ 85 % per package |
| **Mutation** (E-02) | **Stryker Mutator** | `booking-core` (slot generation, RRULE expansion, conflict math) + `crm-core/scoring.ts` + `comparator-protocol` schemas | Mutation score ≥ 70 % on `booking-core`; ≥ 60 % on `crm-core` |
| Component | Vitest + Testing Library | UI primitives in `packages/ui` | Smoke tests + Storybook visual snapshots |
| Integration | Vitest + supertest against an in-memory Drizzle harness | API routes with mocked DB | Smoke per route handler |
| Contract (E-01) | Custom postMessage harness in `packages/comparator-protocol` | Bridge ↔ parent contract | Schema-drift fails build |
| E2E | **Playwright** | Booking happy path, audit submission, lead form, sequence enrollment | Headless on every PR; headed nightly |
| Visual regression | Playwright snapshots | Comparator divider drag, calendar render, OG image generation | Pixel-diff threshold ≤ 0.1 |
| **Load / concurrency** (E-03) | **Grafana k6** | (a) 500 concurrent inserts into bookings exclusion-constrained table — exactly one wins; (b) 1000 concurrent SSE connections with sustained `availabilityChanged` fanout — p99 latency < 200 ms; (c) 100 simultaneous audit jobs — queue stays bounded, Fly.io worker auto-scales | Nightly on `dev`; weekly on `main` against a staging Neon branch |
| **Chaos / resilience** (E-04) | Custom harness from §1.11 | Provider failures, partial-network, queue retries | Nightly `dev`; smoke on every PR |
| **AI evals** (E-05) | **promptfoo** | `packages/ai/evals/*.cases.yaml` | PR diff comment + regression gate |
| Revenue model tests (CIE-08/CIE-26) | Vitest property tests | `packages/revenue-core` assumptions, confidence bands, monotonicity | No overconfident output; fixtures stable |
| Personalization tests (CIE-04/CIE-16/CIE-23) | Miniflare + Playwright | HTMLRewriter slots, cache keys, reset flow, threshold UX | No PII; only approved slots mutate |
| Beacon tests (CIE-24) | Miniflare + k6 | Event validation, rate limits, 14-day report rollup | Invalid events rejected; rollup deterministic |
| Comparator telemetry tests (CIE-05/CIE-07/CIE-13) | Playwright + contract harness | Bridge telemetry schema, overlay positioning, saliency lazy-load | No pointer interception; no schema drift |
| Accessibility | axe-core CLI + manual VoiceOver | Every public route | Zero violations gate |
| Security | Snyk + Socket.dev + ZAP baseline scan | Every release | High/critical CVE blocks release |

- **Test data discipline**: `packages/test-fixtures` exports deterministic builders (`buildLead({ stage: 'qualified' })`); zero faker calls in CI.
- **Single oracle**: Postgres exclusion constraint is the truth — load tests assert on its behavior, not on application code.
- **Coverage of the unhappy path**: every error code emitted by the booking and CRM endpoints has at least one unit test asserting both status and body.
- **CIE privacy regression**: fixtures assert DSAR export/delete includes CIE tables and that personalization/beacon flows do not capture forbidden fields.

### 8.9 Documentation

- Living docs in `docs/`:
  - `docs/runbook.md` — incident response.
  - `docs/disaster-recovery.md`.
  - `docs/onboarding-snapshot.md` — how to add a new old/new pair.
  - `docs/payload-collections.md` — schema reference.
  - `docs/booking-core.md` — slot algorithm walkthrough.
  - `docs/ai-prompts.md` — prompt library + eval criteria.
  - `docs/scope-governor.md` — CIE-30 budgets, MVP/stretch/kill criteria.
  - `docs/conversion-intelligence.md` — CIE schema, overlays, personalization, beacon, and revenue-model source labels.

---

## 9. COST MODEL

### 9.1 Free-tier launch (Months 1–3)

| Service | Cost | Enhancement that adds it |
|---|---|---|
| Cloudflare Pages (main + 50 snapshots) | $0 | base |
| Cloudflare Images | $0 (5 transforms/mo free; pay-as-you-go thereafter) | base |
| Cloudflare R2 | $0 (10 GB free) | base + E-14 (rrweb) |
| Cloudflare Workers / Durable Objects | $0 (100k req/day free) | base + E-15 (PartyKit / DO co-browse) |
| Cloudflare Turnstile | $0 | base |
| Cloudflare Web Analytics | $0 | base |
| Neon Postgres (free tier) | $0 | base; partitioned tables free |
| Upstash Redis + QStash | $0 | base |
| Resend (3k emails/mo free) | $0 | base + E-19 sequences (within free tier at launch) |
| PostHog Cloud (1M events/mo) | $0 | base |
| Sentry (5k errors/mo) | $0 | base |
| Better Stack | $0 | base |
| Anthropic Claude API | $5–25 | base + E-20 NBA + E-21 summaries |
| OpenAI embeddings | $1–5 | base + E-26 internal linking |
| Fly.io audit worker (auto-stop) | $0–3 | base |
| Domain (combatconversions.online) | $1/mo amortized | base |
| **Stripe** (no monthly fee) | $0 + 2.9 % per charge | E-12 |
| **ElevenLabs / Cartesia** (TTS) | $5–22 | E-16 |
| **Stryker Mutator** | $0 (OSS) | E-02 |
| **Grafana k6** (OSS) | $0 | E-03 |
| **Workbox** | $0 (OSS) | E-22, E-24 |
| **Web Push (VAPID)** | $0 | E-22 |
| **Socket.dev** (free tier) | $0 | E-29 |
| **Snyk** (free tier) | $0 | E-29 |
| **Sigstore** | $0 | E-29 |
| **Squawk** | $0 | E-08 |
| **promptfoo** | $0 | E-05 |
| **rrweb / rrweb-player** | $0 | E-14 |
| **PartyKit** (free tier on Cloudflare Workers) | $0 | E-15 |
| **TensorFlow.js** | $0 | CIE-13 |
| **Cloudflare Workers HTMLRewriter / KV** | $0 | CIE-04, CIE-16, CIE-21 |
| **Live Audit Beacon Worker** | $0 | CIE-24 |
| **Wrangler / GitHub API automation** | $0 | CIE-06, CIE-27 |
| **Extra OpenAI embeddings for audits/similarity** | $1-5 | CIE-03, CIE-22 |
| **Additional AI analysis for revenue/sessions** | $3-15 | CIE-08, CIE-10, CIE-17, CIE-24 |
| **iubenda** policy template (one-time legal review) | ~$300 one-time | E-30 |
| **Total** | **~$20–80/mo** + ~$300 one-time | |

### 9.2 Growth tier (Months 4–12, ~10 leads/week)

| Service | Cost |
|---|---|
| Neon Launch tier (incl. read replica + always-on) | $19 |
| Anthropic | $25–75 |
| OpenAI embeddings | $5 |
| Resend Pro (50k emails/mo) | $20 |
| Fly.io audit worker | $0–10 |
| All Cloudflare services | $0–5 |
| PostHog | $0 (still in free tier likely) |
| Better Stack Pro | $0–18 |
| Sentry Team | $0–26 |
| ElevenLabs Creator (E-16) | $22 |
| Stripe Tax | $0 (volume-based) |
| Socket.dev Team (optional) | $0–19 |
| Grafana k6 Cloud (optional, for shared dashboards) | $0–25 |
| Extra Cloudflare Workers/KV for personalization + beacon | $0–10 |
| Additional AI + embeddings for CIE models | $10–40 |
| **Total** | **~$120–300/mo** + Stripe processing on revenue |

### 9.3 Scale tier (Year 2+, ~30 leads/week)

Cost scales primarily with AI token usage, DB, beacon volume, and behavioral event retention. Conservatively budget **$350–650/mo** including all services. Compare with HubSpot Pro at $890/mo for 5 seats — we save the cost of HubSpot alone.

---

## 10. RISK REGISTER & MITIGATIONS

| # | Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|---|
| R-1 | Cloudflare Pages can't run Payload's Node-only modules | Medium | High | Use `nodejs_compat` flag; spike during Phase 1; fallback is Vercel for the main app while keeping Pages for snapshots. |
| R-2 | Old client sites refuse to be iframed despite us owning the redeploy | Low | High | We control the snapshot deploys → we set `frame-ancestors` correctly. CI enforces this. |
| R-3 | Booking double-book under heavy concurrency | Low | High | Postgres exclusion constraint is a hard guarantee; load-tested with 200 concurrent slot inserts. |
| R-4 | Anthropic outage breaks the chatbot | Medium | Medium | AI Gateway auto-fallback to GPT-4o-mini; chatbot UI shows a "limited mode" banner. |
| R-5 | Audit worker overruns Fly.io free tier | Medium | Low | Hard rate limits + per-day budget; auto-stop machine; alert at 80% of budget. |
| R-6 | A snapshot deployment goes down during a live demo | Medium | High | Better Stack alerts the owner instantly; we keep a one-click "redeploy snapshot" button in the admin. |
| R-7 | Neon free-tier compute hours exhaust | Medium | Medium | Upgrade to Launch ($19/mo) at first sign of pressure; usage alert at 80%. |
| R-8 | CRM data loss | Low | Critical | Nightly Payload exports to R2; PITR enabled on Neon Launch tier; quarterly DR drill. |
| R-9 | Lead form spam | High | Low | Turnstile + honeypot + Upstash Ratelimit + email validation; spam goes to a `spam` lead status, not in inbox. |
| R-10 | Performance regresses with new components | Medium | Medium | Lighthouse CI budget gate fails the PR. |
| R-11 | Scope creep delays Phase 1 | High | Medium | This document is the contract. Anything outside is "post-launch backlog." |
| R-12 | Owner burnout on a 12-week solo build | Medium | High | Phase 1 ships in 4 weeks with revenue-generating capability — break the marathon into a sprint + steady-state. |
| R-13 | (E-12) Stripe webhook misses lead to phantom "pending" bookings | Low | High | Idempotency dedupe via `processed_events` table; 10-min auto-release cron sweeps stuck `pending` slots; Better Stack synthetic check posts a fake Stripe event hourly. |
| R-14 | (E-14) rrweb capture inflates R2 storage faster than budget | Medium | Low | Storage-only tier hard cap of 50 GB; lifecycle rule deletes after 90 days; alert at 80 % utilization. |
| R-15 | (E-15) Co-browse Durable Object hits Cloudflare invocation limits during long calls | Low | Medium | Per-room cursor updates throttled to 30 fps; auto-disconnect after 90 min idle; fallback to "presenter mode read-only" when DO billing alarm fires. |
| R-16 | (E-16) Voice TTS overage burns budget after viral share | Medium | Medium | Vercel AI Gateway hard cap; 50 reqs/IP/hr Upstash Ratelimit; canned-phrase R2 cache absorbs 70 %+ of requests. |
| R-17 | (E-25) Programmatic SEO pages trigger Google "thin content" penalty | Medium | High | Mandatory human review gate before publish; quality score ≥ 7 enforcement; quarterly content refresh cron; auto-noindex for stale low-traffic pages. |
| R-18 | (E-28) CSP nonce migration breaks third-party widget | Medium | Medium | 7-day report-only soak before enforcement; per-host SHA hashes pre-computed; rollback flag in Edge Config to disable nonce mode in seconds. |
| R-19 | (E-29) SLSA attestation infrastructure outage blocks emergency deploy | Low | Medium | Documented break-glass procedure (`docs/security/break-glass.md`) — verifies via local cosign with the Sigstore root if Rekor is down; usage logged. |
| R-20 | (E-30) DSAR delete cascades wipe data needed for tax/audit | Low | High | Bookings retain 7-year tax-mandated rows even on delete (CCPA permits); pre-delete snapshot to encrypted R2 with 30-day legal-hold window. |
| R-21 | (E-04) Chaos harness fires in prod by accident | Very low | Critical | Harness is gated by `process.env.CHAOS=1` which is **never** set on `prod`; CI lint fails any code path that calls `chaos.*` outside the harness file. |
| R-22 | (E-22) Web Push notifications classified as spam by browsers | Medium | Medium | Heuristic install gate (≥ 2 visits OR ≥ 90 s on a case study OR booking confirmed); never opt-in by default; categorized notifications (transactional only). |
| R-23 | (E-10) Recurring series rollback at occurrence #N leaves orphan rows on retry | Low | Medium | Series creation is fully transactional; explicit `series_id` index + `ON DELETE CASCADE`; integration test for retry scenarios. |
| R-24 | (E-19) Sequence builder graph cycles produce infinite loops | Medium | Medium | Graph validator rejects cycles at save time; runtime defensive `maxStepsPerRun = 200` halts and logs. |
| R-25 | (CIE-19) BYO-Site generated redesign appears to promise final deliverable quality | Medium | High | Feature-flag until quality gate passes; label as temporary strategy preview; admin review required before sending; no public indexing. |
| R-26 | (CIE-24) Beacon install creates privacy concern for prospects | Medium | Medium | Minimal telemetry only, no keystrokes/session replay by default, clear uninstall docs, signed script, public data dictionary, 14-day auto-expiry. |
| R-27 | (CIE-04/CIE-16/CIE-23) Personalization feels invasive | Medium | Medium | Use only session/niche/geo/referrer signals; provide reset personalization link; no sensitive-category targeting; aggressive CTAs gated by high-intent behavior. |
| R-28 | (CIE-08/CIE-26) Revenue model overstates ROI | Medium | High | Conservative coefficients, confidence bands, visible assumptions, source labels, "estimate not guarantee" copy, periodic calibration against closed-won results. |
| R-29 | (CIE-05/CIE-07/CIE-17) Behavioral analytics volume bloats Postgres | Medium | Medium | Partition `interaction_events`, aggregate nightly, archive raw events to R2 after 90 days, sample low-value anonymous sessions. |
| R-30 | (CIE-13) TensorFlow saliency model hurts comparator performance | Medium | Low | Lazy-load only on toggle, cache model, feature-detect low-end devices, disable under reduced-data or low-memory conditions. |
| R-31 | (CIE-27) Last-known-good fallback masks broken current deployments | Low | Medium | Admin warning remains visible; fallback logs incident; launch checklist fails if current primary is unhealthy for >24h. |
| R-32 | (CIE-30) Scope governor is ignored under pressure | Medium | High | Phase acceptance criteria require budget review; deferred items remain visible in the index; weekly cadence starts with scope review before new work. |

---

## 11. FINAL NORTH-STAR CHECKLIST

| Decision | Locked-in choice |
|---|---|
| Framework | **Next.js 16 App Router** |
| Bundler | **Turbopack (default)** |
| Runtime | **Cloudflare Workers (edge) + Node.js (audit worker)** |
| Styling | **Tailwind CSS 4 + shadcn/ui v2 + Aceternity + Magic UI** |
| Animation | **Motion + GSAP + Lenis + R3F + Lottie + GLSL shaders** |
| Database | **Neon Postgres + pgvector + Drizzle ORM** |
| CMS | **Payload CMS 3 (Next-native, Drizzle Postgres adapter)** |
| Auth | **Payload built-in + TOTP 2FA + Cloudflare Turnstile + Upstash Ratelimit** |
| Storage | **Cloudflare R2** |
| Image transforms | **Cloudflare Images** |
| AI provider | **Anthropic Claude Sonnet 4.6 + Haiku 4.5** |
| AI SDK | **Vercel AI SDK 6 + AI Gateway** |
| Embeddings | **OpenAI text-embedding-3-small + pgvector** |
| Audit worker | **Fly.io + Playwright + Lighthouse CI** |
| Booking system | **Combat Calendar (custom, matching reference image, Postgres exclusion-constrained)** |
| CRM | **Combat CRM (custom Payload collections + admin views)** |
| Email | **Resend + react-email** |
| SMS (optional) | **Self-hosted Gammu/Kannel or SIP via Cloudflare Worker** |
| Analytics | **PostHog Cloud + Cloudflare Web Analytics** |
| Errors | **Sentry** |
| Uptime | **Better Stack + Checkly synthetics** |
| Queue | **Upstash QStash + BullMQ workers on Fly.io** |
| Cache / Pub/Sub | **Upstash Redis** |
| Forms | **React Hook Form + Zod + Turnstile + honeypot** |
| Real-time | **Server-Sent Events + Redis Pub/Sub** |
| State | **Zustand + immer (minimal client state)** |
| Data fetching (client) | **TanStack Query** |
| Search | **pgvector cosine + Claude Haiku re-rank** |
| Command palette | **cmdk (shadcn) + AI search** |
| Drag & drop | **@dnd-kit/core** |
| Markdown / MDX | **next-mdx-remote-client + rehype-pretty-code + shiki** |
| i18n | **next-intl** |
| Date | **date-fns 3 + date-fns-tz + Temporal polyfill** |
| Schema typing | **schema-dts (JSON-LD)** |
| Tests | **Vitest + Playwright (E2E + visual regression)** |
| CI/CD | **GitHub Actions + Wrangler** |
| Webhooks | **GitHub webhooks (HMAC-verified)** |
| Snapshot hosting | **Cloudflare Pages × 50** + **Fly.io for legacy containers** |
| Iframe security | **CSP `frame-ancestors` per snapshot + sandboxed in parent** |
| Comparator modes | **Split (default desktop) / Tabs / Stacked (default mobile) / Scrubber** |
| Comparator content | **LIVE iframes only — no videos, no static screenshots, no GIFs** |
| Domain | **combatconversions.online** with `*.combatconversions.online` wildcard |
| Secrets | **Doppler → Cloudflare Pages env vars** |
| Monitoring | **Sentry + Better Stack + Checkly + PostHog** |
| Backups | **Neon PITR + nightly Payload exports to R2** |
| Payments (E-12) | **Stripe (Checkout + Tax + Customer Portal + Subscriptions)** |
| Booking variants (E-10) | **One-on-one + group + recurring + waitlist** |
| Calendar views (E-11) | **Month (default) / week / agenda / multi-month** |
| Comparator annotations (E-13) | **Persistent pinned overlays, public-toggle, AI-assisted** |
| Session replay (E-14) | **rrweb (consent-gated) + rrweb-player in admin** |
| Co-browse (E-15) | **PartyKit / Cloudflare Durable Objects, presenter mode, signed short-codes** |
| Bridge protocol (E-01) | **Zod schema in `packages/comparator-protocol`, contract-tested cross-repo** |
| Voice I/O (E-16) | **Web Speech in + ElevenLabs/Cartesia out, on-device privacy posture** |
| Conversation persistence (E-17) | **Magic-link cross-device merge, anonymous → email → leadId upgrade** |
| Multi-language AI (E-18) | **English + Spanish + Portuguese, native Claude responses, localized embeddings** |
| Email automation (E-19) | **Visual sequence builder on React Flow, BullMQ runtime, idempotent step logs** |
| Lead intelligence (E-20, E-21) | **AI next-best-action + thread summarization (Haiku), feedback-looped** |
| AI eval (E-05) | **promptfoo CI + golden datasets + champion/challenger feature flag** |
| PWA (E-22, E-24) | **Workbox-managed SW, offline last-5 case studies, opt-in Web Push, share_target** |
| Edge cache (E-23) | **Documented per-route TTL/SWR matrix with surrogate-key invalidation** |
| Programmatic SEO (E-25) | **Niche × city, AI-drafted, human-gated, auto-noindex for stale low-traffic** |
| Internal linking (E-26) | **Embedding-driven editor suggester + reverse-link inbox + weekly orphan/over-link audit** |
| OG variants (E-27) | **Per-platform layouts (Twitter/LinkedIn/FB/Slack/iMessage), AI-assisted defaults, edge-cached 30 d** |
| CSP (E-28) | **Nonce-based + `strict-dynamic`, Trusted-Types adopted, no `unsafe-inline`** |
| Supply chain (E-29) | **SLSA L3 + Sigstore + Socket.dev + Snyk + SBOM + network-egress allow-list in CI** |
| Compliance (E-30) | **GDPR + CCPA + COPPA + DSAR portal + age-gating + lawful-basis registry + 7-yr tax retention** |
| Database performance (E-06, E-07, E-09) | **Read replicas + monthly partitioning + Neon HTTP/PgBouncer split + EXPLAIN budget in CI** |
| Migration safety (E-08) | **Squawk linter + shadow DB + lock-timeout + forward-only with documented rollback** |
| Testing (E-02, E-03, E-04) | **Stryker mutation + k6 load + custom chaos harness, all on the §8.8 pyramid** |
| Resilience (E-04) | **Chaos harness wired in Phase 1; nightly scenarios cover SSE / Redis / QStash / AI failover / cold-start** |
| Performance proof (CIE-01, CIE-25) | **Automated deploy-triggered Lighthouse + UX micro-metrics feeding public Proof Delta cards** |
| Comparator intelligence (CIE-05, CIE-07, CIE-13) | **Bridge telemetry + aggregate conversion overlays + client-side Ghost Dojo saliency** |
| Guided comparator (CIE-02, CIE-09) | **Highlight Moments + versioned `V1 → V2 → V3 → Live` comparator timelines** |
| Similarity personalization (CIE-03, CIE-22) | **Submitted URL/audit embeddings match prospects to "sites like yours" case studies** |
| Revenue intelligence (CIE-08, CIE-26) | **Revenue Leak Calculator + conservative Predicted Revenue Lift model with confidence bands** |
| Audit lab (CIE-12, CIE-19, CIE-24) | **BYO-Site comparator + simulation sandbox + optional 14-day Live Audit Beacon** |
| CRM intelligence (CIE-10, CIE-15, CIE-17, CIE-28) | **Autonomous enrichment + belt progression + AI-annotated session moments + why-hot timeline** |
| Benchmark authority (CIE-11, CIE-14, CIE-18) | **Martial Arts Benchmark Index + Dojo Pulse + Makiwara Board pain-point loop** |
| Edge personalization (CIE-04, CIE-16, CIE-21, CIE-23) | **Cloudflare HTMLRewriter + session intent thresholds, privacy reset, no PII requirement** |
| Offer testing (CIE-29) | **Full offer kits with hero, CTA, audit frame, follow-up, CRM tag, and success metric** |
| Snapshot ops (CIE-06, CIE-27) | **Payload onboarding wizard + demo-readiness checks + last-known-good live deployment fallback** |
| Scope control (CIE-30) | **Phase budgets, MVP/stretch split, kill criteria, and weekly scope review** |

---

## CLOSING NOTE

Combat Conversions is built to be the most product-shaped portfolio in martial-arts web revamps: every line of UI, every API route, every database row exists to convert dojo owners into clients. The 10 phases above are the contract. Phase 1 lands a working site in four weeks. Phases 2–6 land the differentiator (live iframe comparator + Combat Calendar + Combat CRM). Phases 7–10 land scale and growth.

We will revisit this document at every phase boundary. Anything not specified here is out of scope until the corresponding phase. Decisions documented here are durable: if they change, this file is the place to update them.

**Build it. Ship it. Drag the divider yourself.**

— `combatconversions.online`
