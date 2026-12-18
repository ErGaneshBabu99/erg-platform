"use client";

import { useEffect } from "react";

export type NormsEventType =
  | "page_visit"
  | "pdf_download"
  | "pdf_preview"
  | "excel_request_click"
  | "whatsapp_conversion"
  | "from_district_rate";

export function trackNormsEvent(
  event: NormsEventType,
  slug: string,
  source?: string
) {
  try {
    const payload = JSON.stringify({ event, slug, source });
    if (typeof navigator !== "undefined" && navigator.sendBeacon) {
      const blob = new Blob([payload], { type: "application/json" });
      navigator.sendBeacon("/api/norms/track", blob);
      return;
    }
    fetch("/api/norms/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: payload,
      keepalive: true,
    }).catch(() => {});
  } catch {
    // Non-blocking analytics
  }
}

export function NormsPageTracker({ slug }: { slug: string }) {
  useEffect(() => {
    trackNormsEvent("page_visit", slug);

    try {
      const params = new URLSearchParams(window.location.search);
      const fromParam = params.get("from");
      const referrer = document.referrer || "";
      if (fromParam === "district-rate" || referrer.includes("/district-rate")) {
        trackNormsEvent("from_district_rate", slug, referrer || "district-rate");
      }
    } catch {
      // Ignore URL parsing issues
    }
  }, [slug]);

  return null;
}
