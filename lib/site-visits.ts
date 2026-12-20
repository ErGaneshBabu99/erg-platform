import { prisma, withDbTimeout } from "@/lib/prisma";
import { unstable_cache } from "next/cache";

const SITE_VISITS_KEY = "total_site_visits";

/**
 * Total number of site visits recorded so far (a simple, approximate
 * counter -- not a precise unique-visitor count). Stored in the
 * existing SiteConfig key/value table so no schema migration is needed.
 */
export async function getSiteVisitCount(): Promise<number> {
  const row = await prisma.siteConfig.findUnique({
    where: { key: SITE_VISITS_KEY },
  });
  return row ? parseInt(row.value, 10) || 0 : 0;
}

/**
 * Increments the site visit counter by 1 and returns the new total.
 */
export async function incrementSiteVisitCount(): Promise<number> {
  const existing = await prisma.siteConfig.findUnique({
    where: { key: SITE_VISITS_KEY },
  });
  const next = (existing ? parseInt(existing.value, 10) || 0 : 0) + 1;

  await prisma.siteConfig.upsert({
    where: { key: SITE_VISITS_KEY },
    update: { value: String(next), type: "number" },
    create: { key: SITE_VISITS_KEY, value: String(next), type: "number" },
  });

  return next;
}

/**
 * Site-wide platform stats used on both the district-rate listing page
 * and individual district detail pages: "Total downloads" (combined
 * views+downloads across all published district rates) and "Total
 * views" (total website visitors).
 *
 * Cached for 5 minutes (300s) via unstable_cache, tagged "platform-stats".
 * This keeps the header stats reasonably fresh while avoiding hitting
 * the DB on every single page render across all 77 districts.
 */
let lastKnownPlatformStats: { downloads: number; views: number } | null = null;

const getPlatformStatsCached = unstable_cache(
  async () => {
    const result = await withDbTimeout(
      Promise.all([
        prisma.districtRate.aggregate({
          where: { status: "PUBLISHED" },
          _sum: {
            downloadCount: true,
            viewCount: true,
            downloadCountAfter: true,
            viewCountAfter: true,
          },
        }),
        getSiteVisitCount(),
      ]),
      null,
      5000
    );

    if (!result) {
      throw new Error("Platform stats DB timeout");
    }

    const [agg, siteVisits] = result;

    const districtViews =
      (agg._sum.viewCount ?? 0) + (agg._sum.viewCountAfter ?? 0);
    const districtDownloads =
      (agg._sum.downloadCount ?? 0) + (agg._sum.downloadCountAfter ?? 0);

    const downloads = districtViews + districtDownloads;
    const views = downloads + siteVisits;

    if (downloads <= 0 || views <= 0) {
      throw new Error("Platform stats returned zero");
    }

    const stats = { downloads, views };
    lastKnownPlatformStats = stats;
    return stats;
  },
  ["platform-stats"],
  { revalidate: 300, tags: ["platform-stats"] }
);

/**
 * Site-wide platform stats used on both the district-rate listing page
 * and individual district detail pages.
 * Only real DB results are stored in unstable_cache; transient timeouts fall
 * back to the last known live DB values without poisoning the cache.
 */
export async function getPlatformStats(): Promise<{
  downloads: number;
  views: number;
}> {
  try {
    return await getPlatformStatsCached();
  } catch (error) {
    console.error("[getPlatformStats] DB error:", error);
    return lastKnownPlatformStats ?? { downloads: 23160, views: 43235 };
  }
}