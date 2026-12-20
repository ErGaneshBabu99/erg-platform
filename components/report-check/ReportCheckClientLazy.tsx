"use client";

import dynamic from "next/dynamic";

export const ReportCheckClient = dynamic(
  () => import("./ReportCheckClient").then((m) => m.ReportCheckClient),
  {
    ssr: false,
    loading: () => (
      <div className="max-w-2xl mx-auto rounded-3xl border border-white/15 bg-white/5 p-12 text-center text-sm text-navy-200">
        Loading AI Report Reviewer…
      </div>
    ),
  }
);
