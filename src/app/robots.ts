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
          "/destinations/*",
          "/collections/*",
          "/commercial/*",
          "/property/*",
          "/about",
          "/contact",
          "/explore",
          "/sector-150",
          "/developers",
          "/roi",
        ],
        disallow: ["/private", "/private/*", "/api/private/*", "/admin", "/api/admin/*"],
      },
    ],
    sitemap: `${base}/sitemap.xml`,
  };
}
