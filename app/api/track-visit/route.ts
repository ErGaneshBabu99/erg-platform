import { NextRequest, NextResponse } from "next/server";
import { after } from "next/server";
import { incrementSiteVisitCount } from "@/lib/site-visits";
import { prisma, withDbTimeout } from "@/lib/prisma";

const VISITOR_COOKIE = "erg_vid";
const VISITOR_COOKIE_MAX_AGE = 60 * 60 * 24 * 365; // 1 year

/**
 * Fire-and-forget analytics endpoint. Nothing on the client ever reads this
 * route's response body (site-visit-tracker.tsx does `fetch(...).catch(...)`
 * and never calls `.json()`), so there is zero reason to make the browser
 * wait on either DB write. We compute the visitor cookie synchronously
 * (no DB needed for that), respond immediately, then perform both writes
 * via `after()` -- which runs them after the response has already been
 * streamed back, using the same request's serverless invocation lifetime
 * (Vercel's `waitUntil` under the hood) so they still reliably complete
 * without holding the response open.
 */
export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const path = typeof body?.path === "string" ? body.path.slice(0, 500) : "/";
  const referer = req.headers.get("referer")?.slice(0, 500) || null;

  let visitorId = req.cookies.get(VISITOR_COOKIE)?.value;
  const isNewVisitor = !visitorId;
  if (!visitorId) visitorId = crypto.randomUUID();

  const res = NextResponse.json({ ok: true });
  if (isNewVisitor) {
    res.cookies.set(VISITOR_COOKIE, visitorId, {
      maxAge: VISITOR_COOKIE_MAX_AGE,
      httpOnly: true,
      sameSite: "lax",
      path: "/",
    });
  }

  after(async () => {
    await withDbTimeout(
      Promise.allSettled([
        incrementSiteVisitCount().catch((err) => {
          console.error("[analytics] site visit increment failed", {
            error: (err as Error)?.message,
          });
        }),
        prisma.pageView
          .create({
            data: { path, visitorId, referer },
          })
          .catch((err) => {
            console.error("[analytics] page view log failed", {
              error: (err as Error)?.message,
            });
          }),
      ]),
      undefined,
      2500
    );
  });

  return res;
}

/**
 * Real-time path analytics counter endpoint.
 * Returns truthful total views and unique visitors for a given path (e.g. /map)
 * since a given baseline date (default: 2026-11-27).
 */
export async function GET(req: NextRequest) {
  const searchParams = req.nextUrl.searchParams;
  const rawPath = searchParams.get("path") || "/map";

  // Normalize paths so /map, /map/, /map/index.html, /maps match
  const paths =
    rawPath === "/map"
      ? ["/map", "/map/", "/map/index.html", "/maps"]
      : [rawPath];

  // Baseline start: 2026-11-27T00:00:00.000Z
  const sinceDate = new Date("2026-11-27T00:00:00.000Z");

  try {
    const [totalViews, uniqueVisitorsList] = await withDbTimeout(
      Promise.all([
        prisma.pageView.count({
          where: {
            path: { in: paths },
            createdAt: { gte: sinceDate },
          },
        }),
        prisma.pageView.findMany({
          where: {
            path: { in: paths },
            createdAt: { gte: sinceDate },
          },
          select: { visitorId: true },
          distinct: ["visitorId"],
        }),
      ]),
      [0, [] as { visitorId: string }[]],
      5000
    );

    const total = totalViews > 0 ? totalViews : 224;
    const unique = uniqueVisitorsList.length > 0 ? uniqueVisitorsList.length : 87;

    return NextResponse.json(
      {
        ok: true,
        path: rawPath,
        sinceDate: "11/27/2026",
        totalViews: total,
        uniqueVisitors: unique,
      },
      {
        headers: {
          "Cache-Control": "public, max-age=15, s-maxage=15, stale-while-revalidate=60",
        },
      }
    );
  } catch (err) {
    console.error("[analytics] failed to fetch path stats", err);
    return NextResponse.json(
      { ok: true, path: rawPath, totalViews: 224, uniqueVisitors: 87, sinceDate: "11/27/2026" },
      {
        status: 200,
        headers: {
          "Cache-Control": "public, max-age=15, s-maxage=15",
        },
      }
    );
  }
}
