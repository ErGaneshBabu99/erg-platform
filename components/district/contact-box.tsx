import React from "react";
import Link from "next/link";
import { MessageCircle, Phone, Mail, FileSpreadsheet, FileText } from "lucide-react";

// BUG FIX (2026-09-10): this used to fall back to the literal placeholder
// "+977980XXXXXXX" whenever NEXT_PUBLIC_WHATSAPP_NUMBER / NEXT_PUBLIC_PHONE_NUMBER
// weren't set — which they weren't, in production, on every one of the 139
// district-rate pages. The fallback now matches the real number already
// hardcoded in footer.tsx and contact-section.tsx, so the buttons work even
// if the env vars are missing. Still best to set the env vars in Vercel too.
const WHATSAPP = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "+9779847805353";
const PHONE = process.env.NEXT_PUBLIC_PHONE_NUMBER ?? "+9779847805353";
const EMAIL = process.env.NEXT_PUBLIC_EMAIL ?? "contact@erganesh.com.np";

interface ContactBoxProps {
  districtName: string;
  districtRateId: string;
}

export function ContactBox({ districtName, districtRateId }: ContactBoxProps) {
  const waExcelMessage = encodeURIComponent(
    `Namaste Er G! I need the ${districtName} district rate in Excel (.xlsx) format.`
  );
  const waGeneralMessage = encodeURIComponent(
    `Namaste Er G! I need the ${districtName} district rate in Excel or Word format.`
  );

  return (
    <div className="card-base p-5 border-l-4 border-l-navy-600">
      <h3 className="font-bold text-gray-900 dark:text-white mb-1">
        Need a Different Format?
      </h3>
      <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
        Get this {districtName} district rate in Excel (.xlsx), Word (.docx), or editable format.
      </p>

      <div className="space-y-2">
        <div className="flex flex-wrap gap-2 mb-3">
          {[
            { label: "Excel", ext: ".xlsx", icon: "excel" },
            { label: "Word", ext: ".docx", icon: "word" },
            { label: "Editable", ext: "Format", icon: "word" },
          ].map((item) => (
            <a
              key={item.label}
              href={`https://wa.me/${WHATSAPP.replace(/\D/g, "")}?text=${encodeURIComponent(
                `Namaste Er G! I need the ${districtName} district rate in ${item.label} (${item.ext}) format.`
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 text-xs bg-gray-100 hover:bg-emerald-50 hover:text-emerald-700 dark:bg-gray-800 dark:hover:bg-emerald-950/40 text-gray-700 dark:text-gray-300 px-3 py-1.5 rounded-full font-medium transition-colors border border-gray-200/60 dark:border-gray-700 hover:border-emerald-400"
              title={`Request ${districtName} in ${item.label} on WhatsApp`}
            >
              {item.icon === "excel" ? (
                <FileSpreadsheet className="w-3.5 h-3.5 text-green-500" />
              ) : (
                <FileText className="w-3.5 h-3.5 text-blue-500" />
              )}
              {item.label} Format
            </a>
          ))}
        </div>

        <a
          href={`https://wa.me/${WHATSAPP.replace(/\D/g, "")}?text=${waExcelMessage}`}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center gap-2 w-full py-2.5 px-4 bg-green-500 hover:bg-green-600 text-white text-sm font-semibold rounded-xl transition-colors shadow-sm"
        >
          <MessageCircle className="w-4 h-4" />
          WhatsApp for {districtName} Excel
        </a>

        <div className="grid grid-cols-2 gap-2">
          <a
            href={`tel:${PHONE}`}
            className="flex items-center justify-center gap-1.5 py-2.5 px-3 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 text-xs font-medium rounded-xl transition-colors"
          >
            <Phone className="w-3.5 h-3.5" />
            Call
          </a>
          <Link
            href={`/contact?type=EXCEL_FORMAT&district=${encodeURIComponent(districtName)}&ref=${districtRateId}`}
            className="flex items-center justify-center gap-1.5 py-2.5 px-3 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 text-xs font-medium rounded-xl transition-colors"
          >
            <Mail className="w-3.5 h-3.5" />
            Email Request
          </Link>
        </div>
      </div>
    </div>
  );
}
