"use client";

import React from "react";
import Link from "next/link";
import { BookOpen, ArrowRight, FileText } from "lucide-react";
import { NORMS_CATEGORIES } from "@/lib/norms-data";
import { trackNormsEvent } from "./norms-analytics-tracker";

interface DownloadNormsSidebarProps {
  source?: string;
}

export function DownloadNormsSidebar({
  source = "district-rate",
}: DownloadNormsSidebarProps) {
  const handleLinkClick = (slug: string) => {
    trackNormsEvent("from_district_rate", slug, source);
  };

  return (
    <div className="card-base p-5 border-l-4 border-l-amber-500">
      <div className="flex items-center gap-2.5 mb-2">
        <div className="w-8 h-8 rounded-lg bg-amber-500/15 flex items-center justify-center shrink-0">
          <BookOpen className="w-4 h-4 text-amber-600 dark:text-amber-400" />
        </div>
        <h3 className="font-bold text-gray-900 dark:text-white text-sm">
          Download Norms 2083 Too
        </h3>
      </div>

      <p className="text-xs text-gray-500 dark:text-gray-400 mb-3.5 leading-relaxed">
        Pair this District Rate with official Nepal Rate Analysis Norms 2083 PDFs for complete BOQ &amp; tender estimates:
      </p>

      <ul className="space-y-1.5">
        {NORMS_CATEGORIES.map((norm) => (
          <li key={norm.slug}>
            <Link
              href={`/norms/${norm.slug}?from=district-rate`}
              onClick={() => handleLinkClick(norm.slug)}
              className="group flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-xs font-medium text-gray-700 dark:text-gray-200 bg-gray-50 dark:bg-gray-800/70 hover:bg-navy-50 dark:hover:bg-navy-900/40 hover:text-navy-700 dark:hover:text-amber-300 transition-colors"
            >
              <span className="flex items-center gap-2 truncate">
                <FileText className="w-3.5 h-3.5 text-red-500 shrink-0" />
                <span className="truncate">{norm.shortTitle}</span>
              </span>
              <ArrowRight className="w-3.5 h-3.5 opacity-60 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all shrink-0" />
            </Link>
          </li>
        ))}
      </ul>

      <Link
        href="/norms?from=district-rate"
        onClick={() => handleLinkClick("hub")}
        className="mt-3.5 flex items-center justify-center gap-1.5 w-full py-2 px-3 rounded-xl bg-navy-600 hover:bg-navy-700 text-white text-xs font-semibold transition-colors"
      >
        All Norms 2083 Hub
        <ArrowRight className="w-3.5 h-3.5" />
      </Link>
    </div>
  );
}
