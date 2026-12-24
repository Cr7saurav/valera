import type { MetadataRoute } from "next";
import { BRAND } from "@/lib/brand";
import { listPublishedDestinations, listPublishedProperties } from "@/lib/db";
import { EDITORIAL_COLLECTIONS } from "@/lib/placeTaxonomy";

export const dynamic = "force-dynamic";

function parseLastMod(dateStr?: string | null, fallback: Date = new Date()): Date {
  if (!dateStr) return fallback;
  const parsed = new Date(dateStr);
  return Number.isNaN(parsed.getTime()) ? fallback : parsed;
}

export default function sitemap(): MetadataRoute.Sitemap {
  const base = BRAND.siteUrl.replace(/\/$/, "");
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    { path: "/", priority: 1.0, changeFrequency: "daily" as const },
    { path: "/destinations", priority: 0.9, changeFrequency: "weekly" as const },
    { path: "/land", priority: 0.9, changeFrequency: "daily" as const },
    { path: "/land/residential", priority: 0.85, changeFrequency: "weekly" as const },
    { path: "/land/agricultural", priority: 0.85, changeFrequency: "weekly" as const },
    { path: "/land/commercial", priority: 0.85, changeFrequency: "weekly" as const },
    { path: "/commercial/noida-sector-150", priority: 0.9, changeFrequency: "weekly" as const },
    { path: "/sector-150", priority: 0.85, changeFrequency: "weekly" as const },
    { path: "/find-my-match", priority: 0.75, changeFrequency: "monthly" as const },
    { path: "/compare", priority: 0.7, changeFrequency: "weekly" as const },
    { path: "/roi", priority: 0.75, changeFrequency: "monthly" as const },
    { path: "/roi-lab", priority: 0.75, changeFrequency: "monthly" as const },
    { path: "/emi-calculator", priority: 0.7, changeFrequency: "monthly" as const },
    { path: "/explore", priority: 0.8, changeFrequency: "weekly" as const },
    { path: "/developers", priority: 0.75, changeFrequency: "weekly" as const },
    { path: "/contact", priority: 0.65, changeFrequency: "monthly" as const },
    { path: "/about", priority: 0.65, changeFrequency: "monthly" as const },
    { path: "/our-story", priority: 0.65, changeFrequency: "monthly" as const },
    { path: "/legal", priority: 0.6, changeFrequency: "monthly" as const },
    { path: "/cities/noida", priority: 0.85, changeFrequency: "weekly" as const },
    { path: "/cities/greater-noida", priority: 0.85, changeFrequency: "weekly" as const },
    { path: "/cities/jewar", priority: 0.85, changeFrequency: "weekly" as const },
    { path: "/cities/gurugram", priority: 0.85, changeFrequency: "weekly" as const },
    { path: "/cities/munger", priority: 0.85, changeFrequency: "weekly" as const },
    { path: "/cities/dehradun", priority: 0.85, changeFrequency: "weekly" as const },
  ].map(({ path, priority, changeFrequency }) => ({
    url: `${base}${path}`,
    lastModified: now,
    changeFrequency,
    priority,
  }));

  const collectionRoutes: MetadataRoute.Sitemap = EDITORIAL_COLLECTIONS.map((col) => ({
    url: `${base}/collections/${col.slug}`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  const destinations: MetadataRoute.Sitemap = listPublishedDestinations().map((d) => ({
    url: `${base}/destinations/${d.slug}`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: 0.9,
  }));

  const properties: MetadataRoute.Sitemap = listPublishedProperties().map((p) => ({
    url: `${base}/property/${p.slug}`,
    lastModified: parseLastMod(p.checkedDate || p.createdAt, now),
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  return [...staticRoutes, ...collectionRoutes, ...destinations, ...properties];
}
