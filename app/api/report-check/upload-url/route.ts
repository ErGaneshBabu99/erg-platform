import { NextResponse } from "next/server";

// Client-side extraction now handles PDF/DOCX reading directly in the browser,
// so server-side Vercel Blob upload tokens are no longer required.
export async function POST(): Promise<NextResponse> {
  return NextResponse.json(
    { error: "Client-side extraction is active; direct blob upload is disabled." },
    { status: 410 }
  );
}
