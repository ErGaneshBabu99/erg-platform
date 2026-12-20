"use client";

import type { ExtractedDocument, ExtractedSection, SupportedFileType } from "./types";
import { ExtractionError } from "./types";

const HEADING_PATTERNS: RegExp[] = [
  /^\d+(\.\d+)*\s+[A-Z][A-Za-z0-9 ,'&()-]{2,80}$/,
  /^chapter\s+\d+[:\s]/i,
  /^[A-Z][A-Z0-9 &()-]{4,60}$/,
];

function looksLikeHeading(line: string): boolean {
  const trimmed = line.trim();
  if (trimmed.length < 3 || trimmed.length > 90) return false;
  return HEADING_PATTERNS.some((re) => re.test(trimmed));
}

function buildPromptText(sections: ExtractedSection[]): string {
  return sections
    .map((s) => {
      const tag = [
        s.page !== null ? `page=${s.page}` : null,
        s.heading ? `section="${s.heading}"` : null,
      ]
        .filter(Boolean)
        .join(" ");
      return `[${tag || "content"}]\n${s.text}`;
    })
    .join("\n\n");
}

async function extractPdfClient(arrayBuffer: ArrayBuffer, fileName: string): Promise<ExtractedDocument> {
  const pdfjsLib = await import("pdfjs-dist");
  pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.mjs`;

  let pdf: any;
  try {
    pdf = await pdfjsLib.getDocument({ data: arrayBuffer.slice(0) }).promise;
  } catch (err: any) {
    const msg = String(err?.message || err).toLowerCase();
    if (msg.includes("password") || msg.includes("encrypted")) {
      throw new ExtractionError(
        "PASSWORD_PROTECTED",
        "This PDF is password-protected. Please remove the password and upload again."
      );
    }
    throw new ExtractionError(
      "CORRUPTED_FILE",
      "This PDF could not be read. It may be corrupted or in an unsupported format."
    );
  }

  const pageCount: number = pdf.numPages ?? 0;
  const pageTexts: string[] = [];

  for (let i = 1; i <= pageCount; i++) {
    const page = await pdf.getPage(i);
    const textContent = await page.getTextContent();
    const text = textContent.items.map((item: any) => item.str || "").join(" ");
    pageTexts.push(text);
  }

  const totalChars = pageTexts.reduce((sum, t) => sum + t.trim().length, 0);
  if (totalChars === 0) {
    throw new ExtractionError(
      "IMAGE_ONLY_PDF",
      "No selectable text was found in this PDF. It appears to be a scanned/image-only document, which isn't supported yet."
    );
  }

  const sections: ExtractedSection[] = [];
  let currentHeading: string | null = null;

  pageTexts.forEach((rawPageText, idx) => {
    const pageNum = idx + 1;
    const lines = rawPageText
      .split(/\n|(?<=[.?!])\s{2,}/)
      .map((l) => l.trim())
      .filter(Boolean);

    let buffer: string[] = [];
    const flush = () => {
      if (buffer.length) {
        sections.push({ heading: currentHeading, page: pageNum, text: buffer.join(" ") });
        buffer = [];
      }
    };

    if (lines.length === 0) return;
    for (const line of lines) {
      if (looksLikeHeading(line)) {
        flush();
        currentHeading = line;
        continue;
      }
      buffer.push(line);
    }
    flush();
  });

  const promptText = buildPromptText(sections);
  return {
    fileType: "pdf",
    fileName,
    pageCount,
    sections,
    promptText,
    charCount: promptText.length,
  };
}

async function extractDocxClient(arrayBuffer: ArrayBuffer, fileName: string): Promise<ExtractedDocument> {
  const mammoth = await import("mammoth");

  let html: string;
  try {
    const result = await mammoth.convertToHtml({ arrayBuffer });
    html = result.value;
  } catch {
    throw new ExtractionError(
      "CORRUPTED_FILE",
      "This DOCX file could not be read. It may be corrupted or in an unsupported format."
    );
  }

  if (!html || html.replace(/<[^>]+>/g, "").trim().length === 0) {
    throw new ExtractionError(
      "EMPTY_DOCUMENT",
      "The document appears to be empty — no content was found to review."
    );
  }

  const sections: ExtractedSection[] = [];
  let currentHeading: string | null = null;

  const blockRegex = /<(h[1-6]|p|li|td)[^>]*>([\s\S]*?)<\/\1>/gi;
  let match: RegExpExecArray | null;
  while ((match = blockRegex.exec(html)) !== null) {
    const tag = match[1].toLowerCase();
    const text = match[2].replace(/<[^>]+>/g, "").trim();
    if (!text) continue;

    if (tag.startsWith("h")) {
      currentHeading = text;
      continue;
    }
    sections.push({ heading: currentHeading, page: null, text });
  }

  if (sections.length === 0) {
    throw new ExtractionError(
      "EMPTY_DOCUMENT",
      "The document appears to be empty — no content was found to review."
    );
  }

  const promptText = buildPromptText(sections);
  return {
    fileType: "docx",
    fileName,
    pageCount: null,
    sections,
    promptText,
    charCount: promptText.length,
  };
}

export async function extractDocumentClient(file: File): Promise<ExtractedDocument> {
  const lowerName = file.name.toLowerCase();
  const fileType: SupportedFileType | null =
    file.type === "application/pdf" || lowerName.endsWith(".pdf")
      ? "pdf"
      : file.type === "application/vnd.openxmlformats-officedocument.wordprocessingml.document" ||
          lowerName.endsWith(".docx")
        ? "docx"
        : null;

  if (!fileType) {
    throw new ExtractionError("UNSUPPORTED_FILE", "Only PDF and DOCX files are supported.");
  }

  const arrayBuffer = await file.arrayBuffer();
  try {
    return fileType === "pdf"
      ? await extractPdfClient(arrayBuffer, file.name)
      : await extractDocxClient(arrayBuffer, file.name);
  } catch (err) {
    if (err instanceof ExtractionError) throw err;
    throw new ExtractionError(
      "EXTRACTION_FAILED",
      "Something went wrong while reading this document. Please try again."
    );
  }
}
