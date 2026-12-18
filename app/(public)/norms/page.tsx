import type { Metadata } from "next";
import Link from "next/link";
import { FileText, ArrowRight, CheckCircle2, ShieldCheck, Calculator } from "lucide-react";
import { buildMetadata, SITE_URL } from "@/lib/seo";
import { NORMS_CATEGORIES } from "@/lib/norms-data";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { NormsPageTracker } from "@/components/norms/norms-analytics-tracker";
import { NormsExcelBox } from "@/components/norms/norms-excel-box";

export const metadata: Metadata = buildMetadata({
  title: "New Norms 2083 Nepal – Official Rate Analysis Norms PDF Download",
  description:
    "Download latest Government Norms for Rate Analysis 2083 Nepal PDFs for free: Road & Bridge, Building (DUDBC), Irrigation, Water Supply & Sewerage, and Trail Bridge norms.",
  keywords: [
    "new norms 2083 nepal",
    "latest norms for rate analysis",
    "government norms for rate analysis pdf",
    "updated road and bridge norms nepal",
    "new building norms nepal 2083",
    "latest irrigation norms nepal",
    "water supply and sewerage norms 2083",
    "trail bridge norms 2083 nepal",
    "rate analysis norms nepal pdf free download",
    "दर विश्लेषण नर्म्स २०८३",
  ],
  path: "/norms",
});

export default function NormsHubPage() {
  const breadcrumbs = [
    { label: "Home", href: "/" },
    { label: "Norms 2083", href: "/norms" },
  ];

  const collectionSchema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Official Rate Analysis Norms 2083 Nepal",
    description:
      "Complete repository of Nepal Government Rate Analysis Norms 2083 PDFs covering Road & Bridge, Building, Irrigation, Water Supply & Sewerage, and Trail Bridge works.",
    url: `${SITE_URL}/norms`,
    publisher: {
      "@type": "Organization",
      name: "ER G – Engineering Hub Nepal",
      url: SITE_URL,
    },
    hasPart: NORMS_CATEGORIES.map((n) => ({
      "@type": "DigitalDocument",
      name: n.title,
      url: `${SITE_URL}/norms/${n.slug}`,
      encodingFormat: "application/pdf",
    })),
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
      { "@type": "ListItem", position: 2, name: "Norms 2083", item: `${SITE_URL}/norms` },
    ],
  };

  return (
    <>
      <NormsPageTracker slug="hub" />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />

      {/* Hero Header */}
      <div className="bg-gradient-to-br from-navy-950 via-navy-900 to-navy-800 py-14 px-4 relative overflow-hidden">
        <div className="container-erg relative">
          <Breadcrumb items={breadcrumbs} className="mb-4 text-navy-300" />

          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-500/15 border border-amber-400/30 text-amber-300 text-xs font-bold uppercase tracking-wider mb-4">
            <ShieldCheck className="w-3.5 h-3.5" />
            Original Official PDFs • Updated 2083
          </div>

          <h1 className="text-3xl md:text-5xl font-display font-bold text-white leading-tight max-w-4xl">
            Official Rate Analysis Norms 2083 Nepal
          </h1>
          <p className="mt-4 text-navy-200 text-base md:text-lg max-w-3xl leading-relaxed">
            नेपाल सरकारका सडक तथा पुल, भवन निर्माण (DUDBC), सिँचाइ, खानेपानी तथा ढल निकास, र झोलुङ्गे पुल निर्माणका
            आधिकारिक <strong>Rate Analysis Norms 2083</strong> PDF हरू निःशुल्क डाउनलोड तथा अनलाइन प्रिभ्यु गर्नुहोस्।
          </p>
        </div>
      </div>

      {/* Main Content */}
      <div className="container-erg py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Categories List */}
          <div className="lg:col-span-2 space-y-6">
            <div>
              <h2 className="text-2xl font-display font-bold text-gray-900 dark:text-white mb-2">
                All 5 Official Norms 2083 Categories
              </h2>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Select a category below to preview the original PDF online, download for free, or request editable Excel (.xlsx) rate analysis templates.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-5">
              {NORMS_CATEGORIES.map((norm) => (
                <article
                  key={norm.slug}
                  className="card-base p-6 hover:border-navy-400 dark:hover:border-blue-500/50 transition-all"
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                    <div className="space-y-2 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-navy-50 dark:bg-navy-900/60 text-navy-700 dark:text-blue-300 border border-navy-200/60 dark:border-navy-700">
                          {norm.badgeText}
                        </span>
                        <span className="text-xs text-gray-500 dark:text-gray-400 font-medium">
                          PDF · {norm.fileSizeLabel}
                        </span>
                      </div>

                      <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                        <Link
                          href={`/norms/${norm.slug}`}
                          className="hover:text-navy-600 dark:hover:text-amber-300 transition-colors"
                        >
                          {norm.title}
                        </Link>
                      </h3>
                      <p className="text-sm font-medium text-amber-600 dark:text-amber-400">
                        {norm.titleNp}
                      </p>
                      <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
                        {norm.heroSummary}
                      </p>
                    </div>

                    <div className="flex sm:flex-col gap-2.5 shrink-0 sm:w-44">
                      <Link
                        href={`/norms/${norm.slug}`}
                        className="flex-1 flex items-center justify-center gap-1.5 px-4 py-2.5 bg-navy-600 hover:bg-navy-700 text-white text-xs font-semibold rounded-xl transition-colors"
                      >
                        <FileText className="w-3.5 h-3.5" />
                        View &amp; Download
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            {/* Why Combine Norms + District Rates */}
            <section className="card-base p-6 mt-8">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-3">
                How Rate Analysis Works in Nepal (Norms + District Rates)
              </h2>
              <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed mb-4">
                Every accurate Bill of Quantities (BOQ) and e-GP tender estimate in Nepal combines two official documents:
                <strong> (1) Government Rate Analysis Norms</strong> (which fix labour man-days, material quantities, and equipment hours per unit) and
                <strong> (2) Official District Rates (जिल्ला दररेट)</strong> published annually by each of the 77 districts.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-5">
                {[
                  "100% Free & Unrestricted Original PDF Downloads",
                  "Compliant with PPMO e-GP, DUDBC, DoR & DWRI Standards",
                  "Editable Excel (.xlsx) Request Support via WhatsApp",
                  "Direct Integration with 77 District Rate Database",
                ].map((point) => (
                  <div key={point} className="flex items-start gap-2 text-xs text-gray-700 dark:text-gray-300">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                    <span>{point}</span>
                  </div>
                ))}
              </div>
              <Link
                href="/district-rate"
                className="inline-flex items-center gap-2 px-4 py-2.5 bg-amber-500 hover:bg-amber-600 text-navy-950 text-xs font-bold rounded-xl transition-colors"
              >
                <Calculator className="w-4 h-4" />
                Browse All 77 District Rates (2083/84)
                <ArrowRight className="w-4 h-4" />
              </Link>
            </section>
          </div>

          {/* Sidebar */}
          <aside className="space-y-5">
            <NormsExcelBox
              slug="hub"
              normsTitle="Nepal Rate Analysis Norms 2083 (All Categories)"
            />

            <div className="card-base p-5">
              <h3 className="font-bold text-gray-900 dark:text-white text-sm uppercase tracking-wide mb-3">
                Quick Links for Engineers
              </h3>
              <ul className="space-y-2 text-sm">
                <li>
                  <Link href="/district-rate" className="text-navy-600 dark:text-blue-400 hover:underline font-medium">
                    → District Rate Database (77 Districts)
                  </Link>
                </li>
                <li>
                  <Link href="/material-calculator" className="text-navy-600 dark:text-blue-400 hover:underline font-medium">
                    → Concrete &amp; Rebar Material Calculator
                  </Link>
                </li>
                <li>
                  <Link href="/land-converter" className="text-navy-600 dark:text-blue-400 hover:underline font-medium">
                    → Ropani / Bigha Land Unit Converter
                  </Link>
                </li>
                <li>
                  <Link href="/blog" className="text-navy-600 dark:text-blue-400 hover:underline font-medium">
                    → Civil Engineering Blog &amp; BOQ Guides
                  </Link>
                </li>
              </ul>
            </div>
          </aside>
        </div>
      </div>
    </>
  );
}
