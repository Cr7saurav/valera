import type { MetadataRoute } from "next";
import { BRAND } from "@/lib/brand";
import { listPublishedDestinations, listPublishedProperties } from "@/lib/db";
import { EDITORIAL_COLLECTIONS } from "@/lib/placeTaxonomy";

export const dynamic = "force-dynamic";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = BRAND.siteUrl.replace(/\/$/, "");
  const now = new Date();

  const staticRoutes = [
    "/",
    "/land",
    "/commercial/noida-sector-150",
    "/roi",
    "/contact",
    "/about",
    "/explore",
    "/developers",
  ].map((path) => ({
    url: `${base}${path}`,
    lastModified: now,
  }));

  const collectionRoutes = EDITORIAL_COLLECTIONS.map((col) => ({
    url: `${base}/collections/${col.slug}`,
    lastModified: now,
  }));

  const destinations = listPublishedDestinations().map((d) => ({
    url: `${base}/destinations/${d.slug}`,
    lastModified: now,
  }));

  const properties = listPublishedProperties().map((p) => ({
    url: `${base}/property/${p.slug}`,
    lastModified: now,
  }));

  return [...staticRoutes, ...collectionRoutes, ...destinations, ...properties];
}
