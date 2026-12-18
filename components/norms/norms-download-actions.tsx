"use client";

import React from "react";
import { Download } from "lucide-react";
import { trackNormsEvent } from "./norms-analytics-tracker";
import { DownloadCelebration } from "@/components/district/download-celebration";

interface NormsDownloadActionsProps {
  slug: string;
  title: string;
  releaseAssetName: string;
  fileSizeLabel: string;
}

export function NormsDownloadActions({
  slug,
  title,
  releaseAssetName,
  fileSizeLabel,
}: NormsDownloadActionsProps) {
  const downloadUrl = `/api/norms/pdf/${encodeURIComponent(slug)}?mode=download`;

  const handleDownloadClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    trackNormsEvent("pdf_download", slug);

    const rect = e.currentTarget.getBoundingClientRect();
    const originX = rect.left + rect.width / 2;
    const originY = rect.top + rect.height / 2;

    if (typeof window !== "undefined") {
      window.dispatchEvent(
        new CustomEvent("start-pdf-celebration", {
          detail: { originX, originY, districtName: title, fiscalYear: "2083" },
        })
      );
    }
  };

  return (
    <>
      <a
        href={downloadUrl}
        download={releaseAssetName}
        onClick={handleDownloadClick}
        target="_blank"
        rel="noopener noreferrer"
        className="w-full flex items-center justify-center gap-2 px-5 py-3.5 bg-navy-600 hover:bg-navy-700 text-white text-sm font-semibold rounded-xl transition-all shadow-sm hover:shadow"
      >
        <Download className="w-4 h-4" />
        Download Original PDF ({fileSizeLabel})
      </a>
      <DownloadCelebration districtName={title} fiscalYear="2083" isNorms />
    </>
  );
}
