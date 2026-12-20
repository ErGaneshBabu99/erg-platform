import { NextRequest, NextResponse, after } from "next/server";
import { prisma, withDbTimeout } from "@/lib/prisma";

const VISITOR_COOKIE = "erg_vid";
const VISITOR_COOKIE_MAX_AGE = 60 * 60 * 24 * 365;

const ALLOWED_EVENTS = new Set([
  "page_visit",
  "pdf_download",
  "pdf_preview",
  "excel_request_click",
  "whatsapp_conversion",
  "from_district_rate",
]);

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const event = typeof body?.event === "string" && ALLOWED_EVENTS.has(body.event)
    ? body.event
    : "page_visit";
  const slug = typeof body?.slug === "string" ? body.slug.slice(0, 100) : "hub";
  const source = typeof body?.source === "string" ? body.source.slice(0, 200) : null;
  const referer = source || req.headers.get("referer")?.slice(0, 500) || null;

  let visitorId = req.cookies.get(VISITOR_COOKIE)?.value;
  const isNewVisitor = !visitorId;
  if (!visitorId) visitorId = crypto.randomUUID();

  const res = NextResponse.json({ ok: true, event, slug });
  if (isNewVisitor) {
    res.cookies.set(VISITOR_COOKIE, visitorId, {
      maxAge: VISITOR_COOKIE_MAX_AGE,
      httpOnly: true,
      sameSite: "lax",
      path: "/",
    });
  }

  // Record in PageView table asynchronously using standard event path taxonomy
  const trackedPath =
    event === "page_visit"
      ? slug === "hub"
        ? "/norms"
        : `/norms/${slug}`
      : `/norms/event/${event}/${slug}`;

  after(async () => {
    await withDbTimeout(
      prisma.pageView
        .create({
          data: {
            path: trackedPath,
            visitorId,
            referer,
          },
        })
        .catch((err) => {
          console.error("[norms-analytics] failed to record event", {
            event,
            slug,
            error: (err as Error)?.message,
          });
        }),
      undefined,
      2500
    );
  });

  return res;
}
