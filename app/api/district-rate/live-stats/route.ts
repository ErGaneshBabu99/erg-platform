import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const CACHE_HEADERS = {
  "Cache-Control": "public, max-age=60, s-maxage=60, stale-while-revalidate=300",
};

const FALLBACK_HEADERS = {
  "Cache-Control": "public, max-age=15, s-maxage=15",
};

const CACHE_TTL_MS = 60 * 1000;
const FALLBACK_DOWNLOADS = 23160;

interface CachedStats {
  data: { downloads: number };
  timestamp: number;
}

let cachedStats: CachedStats | null = null;
let inflightPromise: Promise<{ downloads: number }> | null = null;

async function fetchStatsFromDB(): Promise<{ downloads: number }> {
  const { prisma, withDbTimeout } = await import("@/lib/prisma");

  const agg = await withDbTimeout(
    prisma.districtRate.aggregate({
      where: { status: "PUBLISHED" },
      _sum: {
        downloadCount: true,
        viewCount: true,
        downloadCountAfter: true,
        viewCountAfter: true,
      },
    }),
    null,
    5000
  );

  if (!agg) {
    throw new Error("Database query timed out");
  }

  const combined =
    (agg._sum.downloadCount ?? 0) +
    (agg._sum.downloadCountAfter ?? 0) +
    (agg._sum.viewCount ?? 0) +
    (agg._sum.viewCountAfter ?? 0);

  return { downloads: combined };
}

export async function GET() {
  const now = Date.now();

  // Return valid in-memory cache if fresh (< 30s)
  if (cachedStats && now - cachedStats.timestamp < CACHE_TTL_MS) {
    return NextResponse.json(cachedStats.data, { headers: CACHE_HEADERS });
  }

  // Coalesce concurrent requests into a single in-flight query
  if (!inflightPromise) {
    inflightPromise = fetchStatsFromDB();
  }

  try {
    const data = await inflightPromise;
    // Update module cache on success
    cachedStats = { data, timestamp: Date.now() };
    return NextResponse.json(data, { headers: CACHE_HEADERS });
  } catch (error) {
    const errMessage = error instanceof Error ? error.message : String(error);
    const sanitized = errMessage.replace(/:[^:@]+@/, ":***@");
    console.error("[live-stats] DB fallback:", sanitized);

    // Return last known or baseline stats with 200 so the UI & crowd requests never fail with 500/503
    const fallback = cachedStats?.data ?? { downloads: FALLBACK_DOWNLOADS };
    return NextResponse.json(fallback, { status: 200, headers: FALLBACK_HEADERS });
  } finally {
    inflightPromise = null;
  }
}
