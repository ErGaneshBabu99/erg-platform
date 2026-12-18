"use client";

import React from "react";
import { FileSpreadsheet, MessageCircle, Phone } from "lucide-react";
import { trackNormsEvent } from "./norms-analytics-tracker";

const WHATSAPP = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "+9779847805353";
const PHONE = process.env.NEXT_PUBLIC_PHONE_NUMBER ?? "+9779847805353";

interface NormsExcelBoxProps {
  slug: string;
  normsTitle: string;
}

export function NormsExcelBox({ slug, normsTitle }: NormsExcelBoxProps) {
  const waMessage = encodeURIComponent(
    `Namaste Er G! I want "${normsTitle}" in Excel (.xlsx) / Editable format.`
  );
  const waUrl = `https://wa.me/${WHATSAPP.replace(/\D/g, "")}?text=${waMessage}`;

  const handleWhatsAppClick = () => {
    trackNormsEvent("excel_request_click", slug, "whatsapp");
    trackNormsEvent("whatsapp_conversion", slug, "excel_request");
  };

  return (
    <div className="card-base p-5 border-l-4 border-l-emerald-500 bg-gradient-to-br from-emerald-50/50 to-white dark:from-emerald-950/20 dark:to-gray-900">
      <div className="flex items-start gap-3 mb-3">
        <div className="w-10 h-10 rounded-xl bg-emerald-500/15 flex items-center justify-center shrink-0">
          <FileSpreadsheet className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
        </div>
        <div>
          <h3 className="font-bold text-gray-900 dark:text-white text-base leading-snug">
            Need Norms in Excel (.xlsx) / Editable Format?
          </h3>
          <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
            Save hours of BOQ &amp; Rate Analysis work. Click below to message directly on WhatsApp for{" "}
            <span className="font-semibold text-gray-800 dark:text-gray-200">{normsTitle}</span>.
          </p>
        </div>
      </div>

      <div className="space-y-2.5 mt-4">
        <a
          href={waUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={handleWhatsAppClick}
          className="flex items-center justify-center gap-2 w-full py-2.5 px-4 bg-green-600 hover:bg-green-700 text-white text-sm font-semibold rounded-xl transition-colors shadow-sm"
        >
          <MessageCircle className="w-4 h-4" />
          Want Excel File? (WhatsApp)
        </a>

        <a
          href={`tel:${PHONE}`}
          className="flex items-center justify-center gap-1.5 w-full py-2.5 px-3 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-200 text-xs font-semibold rounded-xl transition-colors"
        >
          <Phone className="w-3.5 h-3.5 text-navy-600 dark:text-blue-400" />
          Call Er G ({PHONE})
        </a>
      </div>
    </div>
  );
}
