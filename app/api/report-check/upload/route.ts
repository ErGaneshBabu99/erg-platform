import { NextRequest, NextResponse } from "next/server";
import { rateLimit } from "@/lib/security/rate-limit";
import { prisma } from "@/lib/prisma";
import type { ExtractedDocument } from "@/lib/report-check/types";
import { sessionStore } from "@/lib/report-check/sessionStore";
import { getNextIssue } from "@/lib/report-check/reviewer";

export const maxDuration = 60;

const reportCheckUploadRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  maxRequests: 20,
});

function isValidExtractedDocument(doc: unknown): doc is ExtractedDocument {
  if (!doc || typeof doc !== "object") return false;
  const d = doc as Record<string, unknown>;
  return (
    (d.fileType === "pdf" || d.fileType === "docx") &&
    typeof d.fileName === "string" &&
    d.fileName.length > 0 &&
    Array.isArray(d.sections) &&
    typeof d.promptText === "string" &&
    d.promptText.trim().length > 0 &&
    typeof d.charCount === "number"
  );
}

export async function POST(req: NextRequest) {
  const limited = reportCheckUploadRateLimit(req);
  if (limited) return limited;

  const startedAt = Date.now();

  let body: { extracted?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  const extracted = body?.extracted;
  if (!isValidExtractedDocument(extracted)) {
    return NextResponse.json(
      { error: "Extracted document content is missing or invalid." },
      { status: 400 }
    );
  }

  try {
    const session = await sessionStore.create({
      fileName: extracted.fileName,
      fileType: extracted.fileType,
      pageCount: extracted.pageCount ?? null,
      extracted,
    });

    prisma.reportCheckUsage.create({ data: { fileName: extracted.fileName } }).catch((err) => {
      console.error("[analytics] report check usage log failed", { error: (err as Error)?.message });
    });

    const result = await getNextIssue(session, (event) => {
      console.log("[report-check]", {
        ...event,
        pageCount: extracted.pageCount,
        fileType: extracted.fileType,
      });
    });

    console.log("[report-check] upload", {
      sessionId: session.id,
      pageCount: extracted.pageCount,
      fileType: extracted.fileType,
      processingMs: Date.now() - startedAt,
    });

    return NextResponse.json({ sessionId: session.id, ...result });
  } catch (err: any) {
    console.error("[report-check] upload error", { error: err?.message || String(err) });
    return NextResponse.json(
      { error: "Something went wrong while processing your document. Please try again." },
      { status: 500 }
    );
  }
}
