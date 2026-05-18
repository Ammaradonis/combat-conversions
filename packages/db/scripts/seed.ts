import { eq } from "drizzle-orm";

import { db } from "../client";
import {
  availabilityRules,
  eventTypes,
  emailTemplates,
  pages,
  phaseScopeBudgets,
  pipelineStages,
  pipelines,
  projectVersions,
  projects,
  proofDeltaCards,
  providers,
  sequenceEdges,
  sequenceNodes,
  sequences,
  tech,
  testimonials,
} from "../schema";

const IDS = {
  provider: "11111111-1111-4111-8111-111111111111",
  discoveryCall: "22222222-2222-4222-8222-222222222222",
  auditReview: "33333333-3333-4333-8333-333333333333",
  pipeline: "44444444-4444-4444-8444-444444444444",
  nurtureSequence: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
  testimonial: "77777777-7777-4777-8777-777777777777",
};

const stageIds = [
  "55555555-5555-4555-8555-555555555551",
  "55555555-5555-4555-8555-555555555552",
  "55555555-5555-4555-8555-555555555553",
  "55555555-5555-4555-8555-555555555554",
  "55555555-5555-4555-8555-555555555555",
  "55555555-5555-4555-8555-555555555556",
] as const;

const now = new Date();

async function main() {
  console.info("[seed] seeding Phase 2 demo data...");

  await seedProvider();
  await seedEventTypes();
  await seedAvailability();
  await seedContent();
  await seedPipeline();
  await seedPhase5Crm();
  await seedConversionIntelligence();

  console.info("[seed] OK");
}

async function seedPhase5Crm() {
  await db
    .insert(emailTemplates)
    .values([
      templateSeed(
        "lead-autoresponder",
        "Lead autoresponder",
        "Got it — I can take a look at {{academyName}}",
        "Thanks {{name}}. I received the request and can review {{currentSiteUrl}} before we talk.",
      ),
      templateSeed(
        "lead-followup-day-3",
        "Lead follow-up day 3",
        "A quick martial arts website audit angle",
        "The fastest audit angle is the mobile path from landing page to trial-class booking.",
      ),
      templateSeed(
        "audit-completed-discovery-call",
        "Audit completed to discovery call",
        "Your audit is ready",
        "The audit is ready. The highest-leverage next step is a short review call.",
      ),
      templateSeed(
        "hot-lead-personal-reachout",
        "Hot lead personal reach-out",
        "Quick note about the academy site",
        "{{name}}, your activity suggests the revamp may be timely. I can show the highest-impact fix on a short call.",
      ),
    ])
    .onConflictDoNothing();

  await db
    .insert(sequences)
    .values({
      id: IDS.nurtureSequence,
      name: "BJJ academy 14-day trial nurture",
      description: "Six-email Phase 5 launch nurture collapsed to a three-node seed graph.",
      isActive: true,
      updatedAt: now,
    })
    .onConflictDoUpdate({
      target: sequences.id,
      set: { isActive: true, updatedAt: now },
    });

  const nodeIds = {
    trigger: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1",
    wait: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa2",
    email: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa3",
  };
  await db
    .insert(sequenceNodes)
    .values([
      {
        id: nodeIds.trigger,
        sequenceId: IDS.nurtureSequence,
        kind: "trigger",
        label: "Lead created",
        config: { trigger: "lead.created" },
        position: { x: 60, y: 160 },
        updatedAt: now,
      },
      {
        id: nodeIds.wait,
        sequenceId: IDS.nurtureSequence,
        kind: "wait",
        label: "Wait 2 hours",
        config: { delay: "2h" },
        position: { x: 260, y: 160 },
        updatedAt: now,
      },
      {
        id: nodeIds.email,
        sequenceId: IDS.nurtureSequence,
        kind: "action",
        label: "Send autoresponder",
        config: { action: "send_email", templateSlug: "lead-autoresponder" },
        position: { x: 460, y: 160 },
        updatedAt: now,
      },
    ])
    .onConflictDoUpdate({
      target: sequenceNodes.id,
      set: { updatedAt: now },
    });

  await db
    .insert(sequenceEdges)
    .values([
      {
        sequenceId: IDS.nurtureSequence,
        fromNodeId: nodeIds.trigger,
        toNodeId: nodeIds.wait,
        branchLabel: "default",
      },
      {
        sequenceId: IDS.nurtureSequence,
        fromNodeId: nodeIds.wait,
        toNodeId: nodeIds.email,
        branchLabel: "default",
      },
    ])
    .onConflictDoNothing();
}

async function seedConversionIntelligence() {
  for (const budget of phaseBudgetSeeds()) {
    await db
      .insert(phaseScopeBudgets)
      .values(budget)
      .onConflictDoUpdate({
        target: phaseScopeBudgets.phase,
        set: {
          maxDays: budget.maxDays,
          mustShip: budget.mustShip,
          stretch: budget.stretch,
          killCriteria: budget.killCriteria,
          owner: budget.owner,
          status: budget.status,
          updatedAt: now,
        },
      });
  }

  const demoProjects = await db
    .select({
      id: projects.id,
      slug: projects.slug,
      oldUrl: projects.oldUrl,
      newUrl: projects.newUrl,
    })
    .from(projects);

  const versionRows = demoProjects.flatMap((project, index) => [
    {
      id: `88888888-8888-4888-8888-${String(index + 1).padStart(12, "0")}`,
      projectId: project.id,
      label: "Before",
      snapshotUrl: project.oldUrl,
      versionKind: "old" as const,
      sortOrder: 10,
      metrics: { source: "seed" },
      updatedAt: now,
    },
    {
      id: `99999999-9999-4999-9999-${String(index + 1).padStart(12, "0")}`,
      projectId: project.id,
      label: "After",
      snapshotUrl: project.newUrl,
      versionKind: "new" as const,
      sortOrder: 20,
      metrics: { source: "seed" },
      updatedAt: now,
    },
  ]);

  if (versionRows.length > 0) {
    await db
      .insert(projectVersions)
      .values(versionRows)
      .onConflictDoUpdate({
        target: projectVersions.id,
        set: {
          updatedAt: now,
        },
      });
  }

  const proofRows = demoProjects.map((project) => ({
    projectId: project.id,
    metricKey: "trial_cta_lift",
    beforeValue: "baseline",
    afterValue: "+24-38%",
    displayLabel: "Trial CTA lift",
    displayFormat: "percent_delta",
    sortOrder: 10,
    isPublic: true,
    updatedAt: now,
  }));

  if (proofRows.length > 0) {
    await db
      .insert(proofDeltaCards)
      .values(proofRows)
      .onConflictDoUpdate({
        target: [proofDeltaCards.projectId, proofDeltaCards.metricKey],
        set: {
          beforeValue: "baseline",
          afterValue: "+24-38%",
          isPublic: true,
          updatedAt: now,
        },
      });
  }
}

function phaseBudgetSeeds(): Array<typeof phaseScopeBudgets.$inferInsert> {
  const owner = "alkhdrmamwn45@gmail.com";
  return [
    {
      phase: "phase-1",
      maxDays: 5,
      mustShip: ["Monorepo", "CI", "env template", "Cloudflare deploy", "observability smoke"],
      stretch: ["deeper chaos scenarios", "extra status page polish"],
      killCriteria: ["No deployable app by day 5", "CI cannot install consistently"],
      owner,
      status: "shipped",
    },
    {
      phase: "phase-2",
      maxDays: 7,
      mustShip: [
        "Drizzle schema",
        "Payload collections",
        "migrations",
        "seed data",
        "query performance budget",
      ],
      stretch: ["CIE admin collection coverage", "DSAR fixture map"],
      killCriteria: [
        "No table without a migration",
        "No lead/session CIE table outside DSAR coverage",
      ],
      owner,
      status: "shipped",
    },
    {
      phase: "phase-3",
      maxDays: 6,
      mustShip: [
        "Design tokens",
        "UI primitives",
        "calendar/comparator stories",
        "motion defaults",
      ],
      stretch: ["additional animation variants", "more visual regression targets"],
      killCriteria: [
        "Visual polish blocks functional phases",
        "Text or controls overflow at launch breakpoints",
      ],
      owner,
      status: "shipped",
    },
    {
      phase: "phase-4",
      maxDays: 8,
      mustShip: [
        "Combat Calendar",
        "availability",
        "holds",
        "recurring bookings",
        "waitlist",
        "Stripe path",
      ],
      stretch: ["advanced calendar views", "admin batch operations"],
      killCriteria: ["Booking constraint cannot be proven", "Payment path risks double booking"],
      owner,
      status: "shipped",
    },
    {
      phase: "phase-5",
      maxDays: 8,
      mustShip: ["Combat CRM", "pipeline", "lead scoring", "sequence builder", "next-best-action"],
      stretch: ["extra sequence templates", "AI email draft variants"],
      killCriteria: ["CRM slows time-to-first-touch", "Automation can loop or spam"],
      owner,
      status: "shipped",
    },
    {
      phase: "phase-6",
      maxDays: 8,
      mustShip: [
        "Live iframe comparator",
        "bridge protocol",
        "telemetry",
        "annotations",
        "recording",
      ],
      stretch: ["co-browse polish", "more aggregate overlays"],
      killCriteria: ["Any video/screenshot fallback", "Bridge schema drift without contract tests"],
      owner,
      status: "shipped",
    },
    {
      phase: "phase-7",
      maxDays: 7,
      mustShip: ["Portfolio pages", "case studies", "programmatic SEO", "benchmark pages"],
      stretch: ["more city pages", "more offer kits"],
      killCriteria: ["Thin content risk", "SEO pages ship without human review"],
      owner,
      status: "shipped",
    },
    {
      phase: "phase-8",
      maxDays: 8,
      mustShip: ["AI audit", "RAG", "chatbot", "revenue model", "BYO sandbox", "beacon"],
      stretch: ["voice output polish", "more prompt evals"],
      killCriteria: [
        "AI output cannot be evaluated",
        "Revenue model lacks conservative assumptions",
      ],
      owner,
      status: "shipped",
    },
    {
      phase: "phase-9",
      maxDays: 7,
      mustShip: [
        "Performance hardening",
        "PWA",
        "CSP",
        "supply chain",
        "privacy",
        "personalization",
      ],
      stretch: ["cache tuning", "extra security scans"],
      killCriteria: ["Security or privacy regression", "PWA breaks core booking flow"],
      owner,
      status: "shipped",
    },
    {
      phase: "phase-10",
      maxDays: 5,
      mustShip: [
        "Launch checklist",
        "dashboards",
        "onboarding wizard MVP",
        "demo readiness checks",
        "scope governor",
      ],
      stretch: ["automate every external service edge case", "full 50-snapshot monitor import"],
      killCriteria: ["Launch date at risk", "Lead path or live demo path at risk"],
      owner,
      status: "active",
    },
  ];
}

async function seedProvider() {
  await db
    .insert(providers)
    .values({
      id: IDS.provider,
      slug: "founder",
      displayName: "Ammar Al Kheder",
      email: "alkhdrmamwn45@gmail.com",
      defaultTimeZone: "America/Los_Angeles",
      bookingWindowDays: 60,
      bufferAfterMinutes: 15,
      updatedAt: now,
    })
    .onConflictDoUpdate({
      target: providers.slug,
      set: {
        displayName: "Ammar Al Kheder",
        email: "alkhdrmamwn45@gmail.com",
        defaultTimeZone: "America/Los_Angeles",
        bookingWindowDays: 60,
        bufferAfterMinutes: 15,
        updatedAt: now,
      },
    });
}

async function seedEventTypes() {
  await db
    .insert(eventTypes)
    .values([
      {
        id: IDS.discoveryCall,
        providerId: IDS.provider,
        slug: "discovery-call",
        name: "Discovery Call",
        description: "A 30-minute fit check for martial arts academy revamps.",
        durationMinutes: 30,
        bufferAfterMinutes: 15,
        minNoticeMinutes: 240,
        maxFutureDays: 60,
        color: "#1A57FF",
        updatedAt: now,
      },
      {
        id: IDS.auditReview,
        providerId: IDS.provider,
        slug: "audit-review",
        name: "Audit Review",
        description: "A 45-minute walkthrough of the website audit and revamp plan.",
        durationMinutes: 45,
        bufferAfterMinutes: 15,
        minNoticeMinutes: 240,
        maxFutureDays: 60,
        color: "#7A1F2B",
        updatedAt: now,
      },
    ])
    .onConflictDoNothing();
}

async function seedAvailability() {
  const rows = [1, 2, 3, 4, 5].map((dayOfWeek) => ({
    id: `66666666-6666-4666-8666-66666666666${dayOfWeek}`,
    providerId: IDS.provider,
    dayOfWeek,
    startTime: "09:00",
    endTime: "18:00",
    timeZone: "America/Los_Angeles",
  }));

  await db
    .insert(availabilityRules)
    .values(rows)
    .onConflictDoUpdate({
      target: availabilityRules.id,
      set: {
        startTime: "09:00",
        endTime: "18:00",
        timeZone: "America/Los_Angeles",
      },
    });
}

async function seedContent() {
  await db
    .insert(tech)
    .values([
      { slug: "nextjs", name: "Next.js", category: "Frontend" },
      { slug: "payload", name: "Payload CMS", category: "CMS" },
      { slug: "cloudflare-pages", name: "Cloudflare Pages", category: "Hosting" },
      { slug: "drizzle", name: "Drizzle ORM", category: "Database" },
    ])
    .onConflictDoNothing();

  const testimonialRows = await db
    .insert(testimonials)
    .values({
      id: IDS.testimonial,
      authorName: "Demo Academy Owner",
      authorRole: "Owner",
      academyName: "North Park Jiu Jitsu",
      body: "The revamp made our trial offer clearer and gave prospects a faster path to book.",
      rating: 5,
      publishedAt: now,
      updatedAt: now,
    })
    .returning({ id: testimonials.id })
    .onConflictDoUpdate({
      target: testimonials.id,
      set: {
        authorName: "Demo Academy Owner",
        authorRole: "Owner",
        academyName: "North Park Jiu Jitsu",
        body: "The revamp made our trial offer clearer and gave prospects a faster path to book.",
        rating: 5,
        publishedAt: now,
        updatedAt: now,
      },
    });

  const existingTestimonials = testimonialRows.length
    ? testimonialRows
    : await db
        .select({ id: testimonials.id })
        .from(testimonials)
        .where(eq(testimonials.academyName, "North Park Jiu Jitsu"))
        .limit(1);

  const testimonialId = existingTestimonials[0]?.id;

  await db
    .insert(pages)
    .values({
      slug: "privacy",
      title: "Privacy Policy",
      body: lexicalDoc("Combat Conversions stores lead and booking data only to operate the site."),
      seoTitle: "Privacy Policy · Combat Conversions",
      seoDescription: "Privacy policy for combatconversions.online.",
      publishedAt: now,
      updatedAt: now,
    })
    .onConflictDoUpdate({
      target: pages.slug,
      set: {
        title: "Privacy Policy",
        body: lexicalDoc(
          "Combat Conversions stores lead and booking data only to operate the site.",
        ),
        seoTitle: "Privacy Policy · Combat Conversions",
        seoDescription: "Privacy policy for combatconversions.online.",
        publishedAt: now,
        updatedAt: now,
      },
    });

  const northPark = projectSeed({
    slug: "north-park-jiu-jitsu",
    clientName: "North Park Jiu Jitsu",
    clientLocation: "San Diego, CA",
    niche: "bjj",
    tagline: "A clearer trial-class funnel for a neighborhood BJJ academy.",
    oldUrl: "https://old-north-park-bjj.combatconversions.online",
    newUrl: "https://new-north-park-bjj.combatconversions.online",
    conversionLift: "+38% trial-class CTA clicks",
    featured: true,
    sortOrder: 10,
  });

  if (testimonialId) {
    northPark.testimonialId = testimonialId;
  }

  await db
    .insert(projects)
    .values([
      northPark,
      projectSeed({
        slug: "coastal-muay-thai",
        clientName: "Coastal Muay Thai",
        clientLocation: "Oceanside, CA",
        niche: "muay_thai",
        tagline: "A mobile-first redesign around intro offers and fight-team credibility.",
        oldUrl: "https://old-coastal-muay-thai.combatconversions.online",
        newUrl: "https://new-coastal-muay-thai.combatconversions.online",
        conversionLift: "+24% booking-start rate",
        featured: true,
        sortOrder: 20,
      }),
      projectSeed({
        slug: "mission-valley-mma",
        clientName: "Mission Valley MMA",
        clientLocation: "San Diego, CA",
        niche: "mma",
        tagline: "A performance rebuild that makes programs, pricing, and proof easier to scan.",
        oldUrl: "https://old-mission-valley-mma.combatconversions.online",
        newUrl: "https://new-mission-valley-mma.combatconversions.online",
        conversionLift: "+31% qualified lead submissions",
        featured: false,
        sortOrder: 30,
      }),
    ])
    .onConflictDoNothing();
}

async function seedPipeline() {
  await db
    .insert(pipelines)
    .values({
      id: IDS.pipeline,
      slug: "sales",
      name: "Sales",
      description: "Default Combat CRM sales pipeline.",
    })
    .onConflictDoUpdate({
      target: pipelines.slug,
      set: {
        name: "Sales",
        description: "Default Combat CRM sales pipeline.",
      },
    });

  const stages = [
    ["Qualified", 10, 15],
    ["Discovery Booked", 20, 30],
    ["Audit Sent", 30, 45],
    ["Proposal", 40, 70],
    ["Won", 50, 100],
    ["Lost", 60, 0],
  ] as const;

  await db
    .insert(pipelineStages)
    .values(
      stages.map(([name, sortOrder, probability], index) => ({
        id: stageIds[index],
        pipelineId: IDS.pipeline,
        name,
        sortOrder,
        probability,
        isClosed: name === "Won" || name === "Lost",
        isWon: name === "Won",
      })),
    )
    .onConflictDoUpdate({
      target: pipelineStages.id,
      set: {
        pipelineId: IDS.pipeline,
      },
    });
}

function projectSeed(input: {
  slug: string;
  clientName: string;
  clientLocation: string;
  niche: "bjj" | "mma" | "muay_thai";
  tagline: string;
  oldUrl: string;
  newUrl: string;
  conversionLift: string;
  featured: boolean;
  sortOrder: number;
  testimonialId?: string;
}): typeof projects.$inferInsert {
  return {
    ...input,
    summary: lexicalDoc(input.tagline),
    caseStudy: lexicalDoc(
      `${input.clientName} is a demo Phase 2 case study with live old/new snapshot URLs ready for the Phase 6 comparator.`,
    ),
    metricsBefore: {
      lighthouse: { perf: 62, a11y: 78, bp: 80, seo: 72 },
      pageWeightKB: 2200,
      conversionRate: 0.018,
    },
    metricsAfter: {
      lighthouse: { perf: 95, a11y: 98, bp: 100, seo: 96 },
      pageWeightKB: 740,
      conversionRate: 0.031,
    },
    keyFeatures: [
      {
        icon: "calendar",
        title: "Booking-first CTA",
        description: "Every priority path leads to the owned Combat Calendar flow.",
      },
      {
        icon: "activity",
        title: "Performance rebuild",
        description: "Lean pages, stronger copy hierarchy, and faster mobile interaction.",
      },
    ],
    techStack: ["Next.js", "Payload CMS", "Cloudflare Pages", "Drizzle ORM"],
    publishedAt: now,
    createdAt: now,
    updatedAt: now,
  };
}

function templateSeed(
  slug: string,
  name: string,
  subject: string,
  body: string,
): typeof emailTemplates.$inferInsert {
  return {
    slug,
    name,
    subject,
    previewText: body.slice(0, 120),
    bodyHtml: `<main><p>${body}</p></main>`,
    bodyText: body,
    variables: ["name", "academyName", "currentSiteUrl"],
    isActive: true,
    updatedAt: now,
  };
}

function lexicalDoc(text: string) {
  return {
    root: {
      type: "root",
      format: "",
      indent: 0,
      version: 1,
      children: [
        {
          type: "paragraph",
          format: "",
          indent: 0,
          version: 1,
          children: [
            {
              type: "text",
              detail: 0,
              format: 0,
              mode: "normal",
              style: "",
              text,
              version: 1,
            },
          ],
          direction: "ltr",
          textFormat: 0,
          textStyle: "",
        },
      ],
      direction: "ltr",
    },
  };
}

main().catch((err) => {
  console.error("[seed] failed:", err);
  process.exit(1);
});
