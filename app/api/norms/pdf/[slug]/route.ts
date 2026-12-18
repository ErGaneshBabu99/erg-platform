import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { Readable } from "stream";
import { getNormBySlug, NORMS_CDN_BASE_URL } from "@/lib/norms-data";

export const dynamic = "force-dynamic";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const norm = getNormBySlug(slug);

  if (!norm) {
    return NextResponse.json({ error: "Norms document not found" }, { status: 404 });
  }

  const mode = req.nextUrl.searchParams.get("mode") === "view" ? "inline" : "attachment";
  const downloadName = norm.releaseAssetName;

  // 1. In local development (or if Norms folder is present on disk), stream the exact original PDF
  const localFilePath = path.join(process.cwd(), "Norms", norm.localFileName);
  if (fs.existsSync(localFilePath)) {
    const stat = fs.statSync(localFilePath);
    const nodeStream = fs.createReadStream(localFilePath);
    const webStream = Readable.toWeb(nodeStream) as ReadableStream<Uint8Array>;

    return new NextResponse(webStream, {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Length": String(stat.size),
        "Content-Disposition": `${mode}; filename="${downloadName}"`,
        "Cache-Control": "public, max-age=86400",
        "X-Content-Type-Options": "nosniff",
      },
    });
  }

  // 2. In production (Vercel), redirect to GitHub Releases CDN asset (prevents 4.5MB serverless payload limit)
  const cdnUrl = `${NORMS_CDN_BASE_URL.replace(/\/+$/, "")}/${encodeURIComponent(norm.releaseAssetName)}`;
  return NextResponse.redirect(cdnUrl, 302);
}
