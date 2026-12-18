"use client";

import React, { useState } from "react";
import { Download, Eye, ExternalLink, X, FileText } from "lucide-react";
import { trackNormsEvent } from "./norms-analytics-tracker";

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
  const [showPreview, setShowPreview] = useState(false);

  const downloadUrl = `/api/norms/pdf/${encodeURIComponent(slug)}?mode=download`;
  const viewUrl = `/api/norms/pdf/${encodeURIComponent(slug)}?mode=view`;

  const handleDownloadClick = () => {
    trackNormsEvent("pdf_download", slug);
  };

  const handleTogglePreview = () => {
    const next = !showPreview;
    setShowPreview(next);
    if (next) {
      trackNormsEvent("pdf_preview", slug);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-3">
        <a
          href={downloadUrl}
          download={releaseAssetName}
          onClick={handleDownloadClick}
          className="flex-1 flex items-center justify-center gap-2 px-5 py-3 bg-navy-600 hover:bg-navy-700 text-white text-sm font-semibold rounded-xl transition-all shadow-sm hover:shadow"
        >
          <Download className="w-4 h-4" />
          Download Original PDF ({fileSizeLabel})
        </a>

        <button
          type="button"
          onClick={handleTogglePreview}
          className="flex-1 flex items-center justify-center gap-2 px-5 py-3 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 text-navy-700 dark:text-white text-sm font-semibold rounded-xl border border-gray-200 dark:border-gray-700 transition-all cursor-pointer"
        >
          {showPreview ? <X className="w-4 h-4" /> : <Eye className="w-4 h-4 text-navy-600 dark:text-blue-400" />}
          {showPreview ? "Close Online Preview" : "Preview PDF Online"}
        </button>

        <a
          href={viewUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => trackNormsEvent("pdf_preview", slug)}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-3 bg-gray-100 dark:bg-gray-800/80 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-200 text-sm font-medium rounded-xl transition-colors"
          title={`Open ${title} in new tab`}
        >
          <ExternalLink className="w-4 h-4" />
          <span className="sm:hidden lg:inline">New Tab</span>
        </a>
      </div>

      {showPreview && (
        <div className="rounded-2xl border border-gray-200 dark:border-gray-800 overflow-hidden bg-gray-50 dark:bg-gray-900">
          <div className="flex items-center justify-between px-4 py-2.5 bg-navy-900 text-white text-xs">
            <span className="flex items-center gap-2 font-medium truncate">
              <FileText className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              {title} — Online Preview
            </span>
            <a
              href={viewUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-amber-300 hover:text-amber-200 font-semibold shrink-0 ml-3"
            >
              Fullscreen ↗
            </a>
          </div>
          <iframe
            src={viewUrl}
            title={`${title} Online PDF Preview`}
            className="w-full h-[650px] border-0 bg-white"
            loading="lazy"
          />
        </div>
      )}
    </div>
  );
}
