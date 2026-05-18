// Projects, testimonials, tech, pages, media, journal posts.
//
// Lexical-serialized rich text lives in jsonb columns. Payload owns the
// authoring UI; the public site reads via the Local API.

import {
  boolean,
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  unique,
  uuid,
} from "drizzle-orm/pg-core";

import { niche } from "./enums";

export type ProjectMetrics = {
  lighthouse: { perf: number; a11y: number; bp: number; seo: number };
  lcp?: number;
  inp?: number;
  cls?: number;
  ttfb?: number;
  pageWeightKB?: number;
  jsKB?: number;
  trialSignupsPerMonth?: number | null;
  conversionRate?: number | null;
};

export type ProjectKeyFeature = {
  icon: string;
  title: string;
  description: string;
};

export const testimonials = pgTable("testimonials", {
  id: uuid("id").primaryKey().defaultRandom(),
  authorName: text("author_name").notNull(),
  authorRole: text("author_role"),
  academyName: text("academy_name"),
  body: text("body").notNull(),
  photoUrl: text("photo_url"),
  rating: integer("rating"),
  publishedAt: timestamp("published_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const tech = pgTable("tech", {
  id: uuid("id").primaryKey().defaultRandom(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  iconUrl: text("icon_url"),
  category: text("category"),
});

export const media = pgTable("media", {
  id: uuid("id").primaryKey().defaultRandom(),
  url: text("url").notNull(),
  mimeType: text("mime_type"),
  filesize: integer("filesize"),
  width: integer("width"),
  height: integer("height"),
  alt: text("alt"),
  blurhash: text("blurhash"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const projects = pgTable(
  "projects",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    slug: text("slug").notNull().unique(),
    clientName: text("client_name").notNull(),
    clientLocation: text("client_location"),
    niche: niche("niche").notNull(),
    tagline: text("tagline").notNull(),
    summary: jsonb("summary").notNull(),
    caseStudy: jsonb("case_study").notNull(),
    oldUrl: text("old_url").notNull(),
    newUrl: text("new_url").notNull(),
    oldRepo: text("old_repo"),
    newRepo: text("new_repo"),
    metricsBefore: jsonb("metrics_before").$type<ProjectMetrics>().notNull(),
    metricsAfter: jsonb("metrics_after").$type<ProjectMetrics>().notNull(),
    conversionLift: text("conversion_lift"),
    keyFeatures: jsonb("key_features").$type<ProjectKeyFeature[]>().notNull(),
    techStack: jsonb("tech_stack").$type<string[]>().notNull(),
    featuredImageId: uuid("featured_image_id").references(() => media.id, {
      onDelete: "set null",
    }),
    testimonialId: uuid("testimonial_id").references(() => testimonials.id, {
      onDelete: "set null",
    }),
    publishedAt: timestamp("published_at", { withTimezone: true }),
    featured: boolean("featured").notNull().default(false),
    sortOrder: integer("sort_order").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => ({
    publishedIdx: index("idx_projects_published").on(t.publishedAt),
    nicheIdx: index("idx_projects_niche").on(t.niche),
    featuredIdx: index("idx_projects_featured").on(t.featured),
    sortIdx: index("idx_projects_sort").on(t.sortOrder),
  }),
);

export const projectsToTech = pgTable(
  "projects_tech",
  {
    projectId: uuid("project_id")
      .notNull()
      .references(() => projects.id, { onDelete: "cascade" }),
    techId: uuid("tech_id")
      .notNull()
      .references(() => tech.id, { onDelete: "cascade" }),
  },
  (t) => ({
    pk: unique("projects_tech_pkey").on(t.projectId, t.techId),
  }),
);

export const projectGallery = pgTable(
  "project_gallery",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    projectId: uuid("project_id")
      .notNull()
      .references(() => projects.id, { onDelete: "cascade" }),
    mediaId: uuid("media_id")
      .notNull()
      .references(() => media.id, { onDelete: "cascade" }),
    caption: text("caption"),
    sortOrder: integer("sort_order").notNull().default(0),
  },
  (t) => ({
    projectIdx: index("idx_project_gallery_project").on(t.projectId),
  }),
);

export const pages = pgTable("pages", {
  id: uuid("id").primaryKey().defaultRandom(),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  body: jsonb("body").notNull(),
  seoTitle: text("seo_title"),
  seoDescription: text("seo_description"),
  publishedAt: timestamp("published_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const journalPosts = pgTable(
  "journal_posts",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    slug: text("slug").notNull().unique(),
    title: text("title").notNull(),
    excerpt: text("excerpt"),
    body: jsonb("body").notNull(),
    coverImageId: uuid("cover_image_id").references(() => media.id, { onDelete: "set null" }),
    tags: jsonb("tags").$type<string[]>().notNull().default([]),
    publishedAt: timestamp("published_at", { withTimezone: true }),
    readingMinutes: integer("reading_minutes").default(5).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => ({
    publishedIdx: index("idx_journal_published").on(t.publishedAt),
  }),
);

export type Project = typeof projects.$inferSelect;
export type NewProject = typeof projects.$inferInsert;
export type Testimonial = typeof testimonials.$inferSelect;
export type Tech = typeof tech.$inferSelect;
export type Media = typeof media.$inferSelect;
export type Page = typeof pages.$inferSelect;
export type JournalPost = typeof journalPosts.$inferSelect;
