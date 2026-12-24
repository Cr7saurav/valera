import type { MetadataRoute } from "next";
import { BRAND } from "@/lib/brand";

export default function robots(): MetadataRoute.Robots {
  const base = BRAND.siteUrl.replace(/\/$/, "");
  return {
    rules: [
      {
        userAgent: "*",
        allow: [
          "/",
          "/land",
          "/land/*",
          "/destinations",
          "/destinations/*",
          "/collections/*",
          "/cities/*",
          "/commercial/*",
          "/property/*",
          "/find-my-match",
          "/compare",
          "/legal",
          "/about",
          "/our-story",
          "/contact",
          "/explore",
          "/sector-150",
          "/developers",
          "/roi",
          "/roi-lab",
          "/emi-calculator",
        ],
        disallow: ["/private", "/private/*", "/api/*", "/admin", "/crm", "/partner", "/portfolio"],
      },
    ],
    sitemap: `${base}/sitemap.xml`,
  };
}
