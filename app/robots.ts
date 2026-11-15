/**
 * robots.ts — app/robots.ts
 * Generates /robots.txt automatically.
 * Configurable via NEXT_PUBLIC_SITE_URL environment variable.
 */

import { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/admin/",       // admin dashboard
          "/api/",         // API routes
          "/auth/",        // auth pages
          "/*?*search=*",  // crawl budget: prevent indexing duplicate search query variations
          "/*?*sort=*",    // crawl budget: prevent indexing duplicate sorting variations
        ],
      },
      {
        userAgent: "Googlebot",
        allow: "/",
        disallow: [
          "/admin/",
          "/api/",
          "/auth/",
          "/*?*search=*",
          "/*?*sort=*",
        ],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}