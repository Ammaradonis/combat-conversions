import { and, desc, eq, gte, isNotNull, lt } from "drizzle-orm";

import { db, dbReplica, withRetry } from "@cc/db/client";
import {
  bookings,
  eventTypes,
  leads,
  projects,
  type Booking,
  type EventType,
  type Lead,
  type NewLead,
  type Project,
} from "@cc/db/schema";

export type ProjectGridItem = Pick<
  Project,
  | "id"
  | "slug"
  | "clientName"
  | "clientLocation"
  | "niche"
  | "tagline"
  | "conversionLift"
  | "featured"
  | "sortOrder"
  | "publishedAt"
>;

export async function getProjectsForGrid(limit = 24): Promise<ProjectGridItem[]> {
  return dbReplica
    .select({
      id: projects.id,
      slug: projects.slug,
      clientName: projects.clientName,
      clientLocation: projects.clientLocation,
      niche: projects.niche,
      tagline: projects.tagline,
      conversionLift: projects.conversionLift,
      featured: projects.featured,
      sortOrder: projects.sortOrder,
      publishedAt: projects.publishedAt,
    })
    .from(projects)
    .where(isNotNull(projects.publishedAt))
    .orderBy(projects.sortOrder, desc(projects.publishedAt))
    .limit(limit);
}

export async function getFeaturedProjects(limit = 6): Promise<ProjectGridItem[]> {
  return dbReplica
    .select({
      id: projects.id,
      slug: projects.slug,
      clientName: projects.clientName,
      clientLocation: projects.clientLocation,
      niche: projects.niche,
      tagline: projects.tagline,
      conversionLift: projects.conversionLift,
      featured: projects.featured,
      sortOrder: projects.sortOrder,
      publishedAt: projects.publishedAt,
    })
    .from(projects)
    .where(and(eq(projects.featured, true), isNotNull(projects.publishedAt)))
    .orderBy(projects.sortOrder, desc(projects.publishedAt))
    .limit(limit);
}

export async function getProjectBySlug(slug: string): Promise<Project | null> {
  const rows = await dbReplica
    .select()
    .from(projects)
    .where(and(eq(projects.slug, slug), isNotNull(projects.publishedAt)))
    .limit(1);

  return rows[0] ?? null;
}

export async function getActiveEventTypes(providerId: string): Promise<EventType[]> {
  return dbReplica
    .select()
    .from(eventTypes)
    .where(and(eq(eventTypes.providerId, providerId), eq(eventTypes.isActive, true)))
    .orderBy(eventTypes.durationMinutes);
}

export async function getBookingsInRange(
  providerId: string,
  start: Date,
  end: Date,
): Promise<Booking[]> {
  return dbReplica
    .select()
    .from(bookings)
    .where(
      and(
        eq(bookings.providerId, providerId),
        gte(bookings.startTs, start),
        lt(bookings.startTs, end),
      ),
    )
    .orderBy(bookings.startTs);
}

export async function getBookingByPublicToken(token: string): Promise<Booking | null> {
  const rows = await dbReplica
    .select()
    .from(bookings)
    .where(eq(bookings.publicToken, token))
    .limit(1);

  return rows[0] ?? null;
}

export async function createLead(input: NewLead): Promise<Lead> {
  const rows = await withRetry(() => db.insert(leads).values(input).returning());
  const lead = rows[0];
  if (!lead) {
    throw new Error("Lead insert did not return a row.");
  }

  return lead;
}
