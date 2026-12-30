import type { Metadata } from "next";
import Link from "next/link";
import { buildMetadata, SITE_URL, SITE_NAME_FULL } from "@/lib/seo";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { MaterialCalculatorClient } from "@/components/tools/MaterialCalculatorClient";
import { CheckCircle2, HelpCircle, ArrowRight } from "lucide-react";

const baseMetadata = buildMetadata({
  title: "Plaster Calculator Nepal – Cement & Sand for 12mm, 15mm, 20mm",
  description:
    "Free wall and ceiling plaster calculator for Nepal. Estimate Cement bags and Sand (cft/m³) for 12 mm internal plaster, 15 mm rough wall plaster, and 20 mm external plaster across 1:3, 1:4, 1:5, and 1:6 ratios.",
  keywords: [
    "plaster calculator nepal",
    "plaster cement sand calculation",
    "12mm plaster cement quantity",
    "15mm plaster ratio nepal",
    "20mm external plaster calculation",
    "प्लास्टर सिमेन्ट बालुवा हिसाब",
    "ceiling plaster material calculator",
  ],
  path: "/plaster-calculator",
});

export const metadata: Metadata = {
  ...baseMetadata,
  other: {
    "geo.region": "NP",
    "geo.placename": "Nepal",
    "geo.position": "28.3949;84.1240",
    ICBM: "28.3949, 84.1240",
  },
};

const breadcrumbs = [
  { label: "Home", href: "/" },
  { label: "Plaster Calculator" },
];

const plasterTable = [
  { type: "12 mm Internal Wall", ratio: "1 : 4", cement: "0.092 bags/m²", sand: "0.45 cft/m²" },
  { type: "12 mm Ceiling Plaster", ratio: "1 : 3", cement: "0.115 bags/m²", sand: "0.42 cft/m²" },
  { type: "15 mm Rough / Inside Wall", ratio: "1 : 4", cement: "0.115 bags/m²", sand: "0.56 cft/m²" },
  { type: "20 mm External Wall", ratio: "1 : 4", cement: "0.153 bags/m²", sand: "0.75 cft/m²" },
];

const faqs = [
  {
    q: "What plaster thickness and ratio is best for internal and external walls?",
    a: "Use 12 mm plaster (1 : 4) for smooth internal walls, 12 mm (1 : 3) for ceilings, 15 mm for rougher brick faces, and 20 mm (1 : 4) for exterior weather-exposed walls.",
  },
  {
    q: "How is dry mortar volume calculated for plaster?",
    a: "Multiply the plaster area by thickness to get wet mortar volume, then multiply by 1.33 to account for dry volume voids and surface unevenness/wastage.",
  },
  {
    q: "Should I subtract door and window openings when calculating plaster?",
    a: "Yes, for large openings deduct the opening area and add the reveal/jamb surface area if accurate BOQ quantities are needed.",
  },
];

function buildSchema() {
  const pageUrl = `${SITE_URL}/plaster-calculator`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebApplication",
        name: "Plaster Cement & Sand Calculator Nepal",
        url: pageUrl,
        applicationCategory: "UtilitiesApplication",
        operatingSystem: "Any",
        isAccessibleForFree: true,
        provider: { "@type": "Organization", name: SITE_NAME_FULL, url: SITE_URL },
        spatialCoverage: { "@type": "Place", name: "Nepal" },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
          { "@type": "ListItem", position: 2, name: "Plaster Calculator", item: pageUrl },
        ],
      },
      {
        "@type": "FAQPage",
        mainEntity: faqs.map((f) => ({
          "@type": "Question",
          name: f.q,
          acceptedAnswer: { "@type": "Answer", text: f.a },
        })),
      },
    ],
  };
}

export default function PlasterCalculatorPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(buildSchema()) }}
      />

      <section className="relative overflow-hidden bg-navy-950">
        <div className="absolute inset-0 mesh-gradient animate-gradient-shift pointer-events-none" />
        <div className="absolute inset-0 pointer-events-none">
          <img src="/hero-bg1.png" alt="" className="absolute inset-0 w-full h-full object-cover opacity-[0.16]" />
          <div className="absolute inset-0 bg-navy-950/75" />
        </div>

        <div className="container-erg relative py-12 md:py-16">
          <Breadcrumb items={breadcrumbs} className="mb-6 text-navy-300" />
          <div className="text-center max-w-3xl mx-auto mb-10 animate-erg-fade-up">
            <div className="flex items-center justify-center gap-2.5 mb-4">
              <span className="inline-block w-6 h-px bg-accent" />
              <span className="text-accent text-xs font-semibold tracking-[0.18em] uppercase">
                Wall &amp; Ceiling Plaster Estimator
              </span>
              <span className="inline-block w-6 h-px bg-accent" />
            </div>
            <h1 className="text-3xl sm:text-5xl font-display font-bold text-white leading-[1.12] tracking-tight mb-4">
              Plaster Material Calculator
            </h1>
            <p className="text-navy-200 text-base md:text-lg leading-relaxed">
              Instantly calculate <strong className="text-white">Cement bags and Sand (cft/m³)</strong> for 12 mm, 15 mm, and 20 mm plaster across 1:3 to 1:6 mix ratios.
            </p>
          </div>
          <MaterialCalculatorClient initialTab="plaster" />
        </div>
      </section>

      <section className="py-14 bg-white dark:bg-gray-950 border-t border-gray-100 dark:border-gray-800">
        <div className="container-erg space-y-10">
          <div>
            <h2 className="text-2xl font-display font-bold text-gray-900 dark:text-white mb-2">
              Plaster Cement &amp; Sand per 1 m² (Quick Reference)
            </h2>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-5">
              Calculated using dry mortar factor 1.33 and 50 kg cement bag = 0.0347 m³.
            </p>
            <div className="overflow-x-auto rounded-2xl border border-gray-200 dark:border-gray-800">
              <table className="w-full text-left text-sm">
                <thead className="bg-navy-50 dark:bg-navy-900/40 text-gray-800 dark:text-gray-200 text-xs uppercase tracking-wider">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Plaster Type</th>
                    <th className="px-4 py-3 font-semibold">Mix Ratio</th>
                    <th className="px-4 py-3 font-semibold">Cement / m²</th>
                    <th className="px-4 py-3 font-semibold">Sand / m²</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-800 text-gray-700 dark:text-gray-300">
                  {plasterTable.map((row) => (
                    <tr key={row.type} className="hover:bg-gray-50 dark:hover:bg-gray-900/50">
                      <td className="px-4 py-3 font-semibold text-gray-900 dark:text-white">{row.type}</td>
                      <td className="px-4 py-3">{row.ratio}</td>
                      <td className="px-4 py-3 font-medium">{row.cement}</td>
                      <td className="px-4 py-3">{row.sand}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="rounded-2xl border border-gray-200 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-900/40 p-6 sm:p-8">
            <div className="flex items-center gap-2 mb-5">
              <HelpCircle className="w-5 h-5 text-navy-600 dark:text-blue-400" />
              <h2 className="text-xl font-display font-bold text-gray-900 dark:text-white">
                Plaster Calculation FAQs
              </h2>
            </div>
            <div className="grid gap-6 md:grid-cols-3">
              {faqs.map((f) => (
                <div key={f.q}>
                  <h3 className="flex items-start gap-2 text-sm font-semibold text-gray-900 dark:text-white">
                    <CheckCircle2 className="w-4 h-4 text-navy-600 dark:text-blue-400 shrink-0 mt-0.5" />
                    <span>{f.q}</span>
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400 pl-6 mt-1">{f.a}</p>
                </div>
              ))}
            </div>
            <div className="mt-6 pt-5 border-t border-gray-200 dark:border-gray-800 flex flex-wrap gap-3">
              <Link href="/district-rate" className="inline-flex items-center gap-1.5 rounded-xl bg-navy-700 px-4 py-2 text-xs font-semibold text-white hover:bg-navy-800">
                Check District Cement &amp; Sand Rates <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <Link href="/brickwork-calculator" className="inline-flex items-center gap-1.5 rounded-xl border border-gray-300 dark:border-gray-700 px-4 py-2 text-xs font-semibold text-gray-800 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800">
                Brickwork Calculator <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <Link href="/concrete-calculator" className="inline-flex items-center gap-1.5 rounded-xl border border-gray-300 dark:border-gray-700 px-4 py-2 text-xs font-semibold text-gray-800 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800">
                Concrete Calculator <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
