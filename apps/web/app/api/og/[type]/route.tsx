// Dynamic OG image generator (PLAN.md §7.8 + §7.12 E-27).
// /api/og/[type]?slug=...&platform=...
// type: case-study | service | programmatic | journal | default
// platform: twitter | linkedin | facebook | slack | imessage (defaults via UA sniff)

import { ImageResponse } from "next/og";

import type { NextRequest } from "next/server";

import { getCityBySlug } from "@/lib/content/cities";
import { getDemoProjectBySlug } from "@/lib/content/demo-projects";
import { getJournalPostBySlug } from "@/lib/content/journal";
import { getNicheByPayloadKey } from "@/lib/content/niches";

export const runtime = "edge";

type Platform = "twitter" | "linkedin" | "facebook" | "slack" | "imessage" | "default";

const PLATFORM_DIMS: Record<Platform, { w: number; h: number }> = {
  twitter: { w: 1200, h: 675 },
  linkedin: { w: 1200, h: 627 },
  facebook: { w: 1200, h: 630 },
  slack: { w: 1200, h: 630 },
  imessage: { w: 1200, h: 1200 },
  default: { w: 1200, h: 630 },
};

function detectPlatform(req: NextRequest, query: string | null): Platform {
  const explicit = query?.toLowerCase() as Platform;
  if (explicit && PLATFORM_DIMS[explicit]) return explicit;
  const ua = req.headers.get("user-agent")?.toLowerCase() ?? "";
  if (ua.includes("twitterbot")) return "twitter";
  if (ua.includes("linkedinbot")) return "linkedin";
  if (ua.includes("facebookexternalhit") || ua.includes("facebot")) return "facebook";
  if (ua.includes("slackbot")) return "slack";
  if (ua.includes("whatsapp") || ua.includes("imessage")) return "imessage";
  return "default";
}

function getContent(type: string, slug: string | null, niche: string | null, city: string | null) {
  if (type === "case-study" && slug) {
    const project = getDemoProjectBySlug(slug);
    if (project) {
      return {
        brand: "COMBAT CONVERSIONS",
        eyebrow: project.clientLocation,
        headline: project.clientName,
        sub: project.tagline,
        metricLabel: "Conversion lift",
        metricValue: project.conversionLift,
      };
    }
  }
  if (type === "service" && niche) {
    const n = getNicheByPayloadKey(niche) ?? getNicheByPayloadKey(niche.replace("-", "_"));
    const tag = n?.title ?? "Martial arts website design";
    return {
      brand: "COMBAT CONVERSIONS",
      eyebrow: "Services",
      headline: tag,
      sub: n?.hero.sub ?? "Live before/after revamps for martial arts academies.",
      metricLabel: "Specialty",
      metricValue: n?.shortLabel ?? "Martial Arts",
    };
  }
  if (type === "programmatic" && niche && city) {
    const n = getNicheByPayloadKey(niche);
    const c = getCityBySlug(city);
    if (n && c) {
      return {
        brand: "COMBAT CONVERSIONS",
        eyebrow: `${c.name}, ${c.region}`,
        headline: `${n.title} in ${c.name}`,
        sub: `Live before/after revamps for ${n.shortLabel} academies in ${c.name}.`,
        metricLabel: "Local",
        metricValue: c.name,
      };
    }
  }
  if (type === "journal" && slug) {
    const post = getJournalPostBySlug(slug);
    if (post) {
      return {
        brand: "COMBAT CONVERSIONS · JOURNAL",
        eyebrow: post.kind.replace("-", " "),
        headline: post.title,
        sub: post.excerpt,
        metricLabel: "Read",
        metricValue: `${post.readingMinutes} min`,
      };
    }
  }
  return {
    brand: "COMBAT CONVERSIONS",
    eyebrow: "Martial arts website revamps",
    headline: "Live before/after portfolio",
    sub: "The only specialist whose portfolio lets you drag the divider yourself.",
    metricLabel: "Specialty",
    metricValue: "Martial Arts",
  };
}

export async function GET(req: NextRequest, ctx: { params: Promise<{ type: string }> }) {
  const { type } = await ctx.params;
  const url = new URL(req.url);
  const slug = url.searchParams.get("slug");
  const niche = url.searchParams.get("niche");
  const city = url.searchParams.get("city");
  const platform = detectPlatform(req, url.searchParams.get("platform"));
  const content = getContent(type, slug, niche, city);
  const dims = PLATFORM_DIMS[platform];

  const accent = "#1a57ff";
  const bg = "#fafaf7";
  const fg = "#0e0e10";
  const muted = "#5a5a60";

  const layoutByPlatform: Record<Platform, React.ReactElement> = {
    twitter: (
      <div style={baseStyle(dims, bg, fg)}>
        <div style={{ padding: 64, display: "flex", flexDirection: "column", height: "100%", justifyContent: "space-between" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontSize: 18, letterSpacing: 4, color: accent, fontWeight: 600 }}>{content.brand}</span>
            <span style={{ fontSize: 16, color: muted }}>{content.eyebrow}</span>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <h1 style={{ fontSize: 72, lineHeight: 1.02, margin: 0, color: fg, fontWeight: 700 }}>{content.headline}</h1>
            <p style={{ fontSize: 28, lineHeight: 1.3, margin: 0, color: muted, maxWidth: 900 }}>{content.sub}</p>
          </div>
          <div style={{ display: "flex", gap: 24, alignItems: "baseline" }}>
            <span style={{ fontSize: 18, color: muted, textTransform: "uppercase", letterSpacing: 2 }}>{content.metricLabel}</span>
            <span style={{ fontSize: 36, color: accent, fontWeight: 700 }}>{content.metricValue}</span>
          </div>
        </div>
      </div>
    ),
    linkedin: (
      <div style={baseStyle(dims, "#0e1929", "#ffffff")}>
        <div style={{ padding: 60, display: "flex", flexDirection: "column", height: "100%", justifyContent: "space-between" }}>
          <span style={{ fontSize: 16, letterSpacing: 4, color: "#7fa0ff", fontWeight: 600 }}>{content.brand}</span>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <span style={{ fontSize: 18, color: "#9ca3af", textTransform: "uppercase", letterSpacing: 2 }}>{content.eyebrow}</span>
            <h1 style={{ fontSize: 60, lineHeight: 1.05, margin: 0, color: "#ffffff", fontWeight: 700 }}>{content.headline}</h1>
            <p style={{ fontSize: 24, lineHeight: 1.4, margin: 0, color: "#cbd5e1", maxWidth: 900 }}>{content.sub}</p>
          </div>
          <div style={{ display: "flex", gap: 24, alignItems: "baseline", borderTop: "1px solid #1f2937", paddingTop: 20 }}>
            <span style={{ fontSize: 16, color: "#9ca3af", textTransform: "uppercase", letterSpacing: 2 }}>{content.metricLabel}</span>
            <span style={{ fontSize: 32, color: "#7fa0ff", fontWeight: 700 }}>{content.metricValue}</span>
          </div>
        </div>
      </div>
    ),
    facebook: (
      <div style={baseStyle(dims, bg, fg)}>
        <div style={{ padding: 80, display: "flex", flexDirection: "column", height: "100%", justifyContent: "center", alignItems: "center", textAlign: "center" }}>
          <span style={{ fontSize: 20, letterSpacing: 4, color: accent, fontWeight: 600, marginBottom: 24 }}>{content.brand}</span>
          <p style={{ fontSize: 96, lineHeight: 1, margin: 0, color: accent, fontWeight: 800 }}>{content.metricValue}</p>
          <p style={{ fontSize: 36, lineHeight: 1.2, margin: "24px 0 0", color: fg, fontWeight: 600, maxWidth: 1000 }}>{content.headline}</p>
        </div>
      </div>
    ),
    slack: (
      <div style={baseStyle(dims, bg, fg)}>
        <div style={{ padding: 80, display: "flex", flexDirection: "column", height: "100%", justifyContent: "center", gap: 18 }}>
          <span style={{ fontSize: 20, letterSpacing: 4, color: accent, fontWeight: 600 }}>{content.brand}</span>
          <h1 style={{ fontSize: 56, lineHeight: 1.05, margin: 0, color: fg, fontWeight: 700, maxWidth: 1000 }}>{content.headline}</h1>
          <p style={{ fontSize: 24, color: muted, margin: 0, maxWidth: 1000 }}>{content.sub}</p>
        </div>
      </div>
    ),
    imessage: (
      <div style={baseStyle(dims, bg, fg)}>
        <div style={{ padding: 80, display: "flex", flexDirection: "column", height: "100%", justifyContent: "center", alignItems: "center", textAlign: "center", gap: 24 }}>
          <span style={{ fontSize: 18, letterSpacing: 4, color: accent, fontWeight: 600 }}>{content.brand}</span>
          <h1 style={{ fontSize: 68, lineHeight: 1.05, margin: 0, color: fg, fontWeight: 700 }}>{content.headline}</h1>
          <p style={{ fontSize: 26, color: muted, margin: 0, maxWidth: 1000 }}>{content.sub}</p>
          <p style={{ fontSize: 40, color: accent, fontWeight: 700, margin: 0 }}>{content.metricValue}</p>
        </div>
      </div>
    ),
    default: (
      <div style={baseStyle(dims, bg, fg)}>
        <div style={{ padding: 72, display: "flex", flexDirection: "column", height: "100%", justifyContent: "space-between" }}>
          <span style={{ fontSize: 18, letterSpacing: 4, color: accent, fontWeight: 600 }}>{content.brand}</span>
          <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
            <span style={{ fontSize: 18, color: muted, textTransform: "uppercase", letterSpacing: 2 }}>{content.eyebrow}</span>
            <h1 style={{ fontSize: 64, lineHeight: 1.05, margin: 0, color: fg, fontWeight: 700, maxWidth: 1000 }}>{content.headline}</h1>
            <p style={{ fontSize: 24, color: muted, margin: 0, maxWidth: 1000 }}>{content.sub}</p>
          </div>
          <span style={{ fontSize: 28, color: accent, fontWeight: 700 }}>{content.metricValue}</span>
        </div>
      </div>
    ),
  };

  return new ImageResponse(layoutByPlatform[platform], {
    width: dims.w,
    height: dims.h,
    headers: {
      "Cache-Control": "public, s-maxage=2592000, max-age=2592000, stale-while-revalidate=86400",
      "X-OG-Platform": platform,
    },
  });
}

function baseStyle(dims: { w: number; h: number }, bg: string, fg: string): React.CSSProperties {
  return {
    width: "100%",
    height: "100%",
    background: bg,
    color: fg,
    display: "flex",
    fontFamily: "system-ui, -apple-system, Segoe UI, Roboto, Inter, Arial, sans-serif",
    backgroundImage:
      "linear-gradient(120deg, rgba(26,87,255,0.10), transparent 36%), linear-gradient(0deg, rgba(14,14,16,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(14,14,16,0.04) 1px, transparent 1px)",
    backgroundSize: `${dims.w}px ${dims.h}px, 48px 48px, 48px 48px`,
  };
}
