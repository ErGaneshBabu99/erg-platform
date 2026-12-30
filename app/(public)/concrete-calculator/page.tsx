import type { Metadata } from "next";
import Link from "next/link";
import { buildMetadata, SITE_URL, SITE_NAME_FULL } from "@/lib/seo";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { MaterialCalculatorClient } from "@/components/tools/MaterialCalculatorClient";
import { CheckCircle2, HelpCircle, ArrowRight } from "lucide-react";

const baseMetadata = buildMetadata({
  title: "Concrete Calculator Nepal – Cement, Sand & Aggregate (M10–M25)",
  description:
    "Free concrete mix calculator for Nepal: calculate exact Cement bags, Sand (cft/m³), and Crushed Aggregate for M10, M15, M20, and M25 PCC/RCC slabs, beams, columns, and footings.",
  keywords: [
    "concrete calculator nepal",
    "cement sand aggregate calculator",
    "m20 concrete ratio nepal",
    "m25 concrete mix calculation",
    "slab concrete calculator in feet",
    "cement bags per cubic meter",
    "ढलान सिमेन्ट बालुवा गिट्टी हिसाब",
    "concrete material estimator boq nepal",
  ],
  path: "/concrete-calculator",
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
  { label: "Concrete Calculator" },
];

const mixTable = [
  { grade: "M10 (1 : 3 : 6)", use: "Lean Concrete / PCC Bedding", cement: "4.4 bags/m³", sand: "0.46 m³ (16.3 cft)", agg: "0.92 m³ (32.6 cft)" },
  { grade: "M15 (1 : 2 : 4)", use: "PCC / Footing Base / Pathways", cement: "6.3 bags/m³", sand: "0.44 m³ (15.5 cft)", agg: "0.88 m³ (31.1 cft)" },
  { grade: "M20 (1 : 1.5 : 3)", use: "RCC Slab, Beam, Column (Residential)", cement: "8.1 bags/m³", sand: "0.42 m³ (14.8 cft)", agg: "0.84 m³ (29.7 cft)" },
  { grade: "M25 (1 : 1 : 2)", use: "Heavy RCC Columns / Water Tanks", cement: "11.1 bags/m³", sand: "0.39 m³ (13.6 cft)", agg: "0.77 m³ (27.2 cft)" },
];

const faqs = [
  {
    q: "How many bags of cement are required in 1 m³ of M20 concrete?",
    a: "For 1 m³ of wet M20 concrete (1 : 1.5 : 3), multiply by the dry volume factor 1.54 to get 1.54 m³ dry volume. Cement volume = (1 / 5.5) × 1.54 = 0.28 m³, which equals about 8.1 bags of 50 kg cement (0.0347 m³ per bag).",
  },
  {
    q: "Which concrete grade is commonly used for house slabs in Nepal?",
    a: "Most residential RCC slabs, beams, and lintels in Nepal use M20 (1 : 1.5 : 3) grade concrete. Columns in multi-storey houses and earthquake-resistant buildings under NBC 105 often use M20 or M25 (1 : 1 : 2).",
  },
  {
    q: "Why do civil engineers multiply wet concrete volume by 1.54?",
    a: "When dry cement, sand, and aggregate are mixed with water, finer particles fill the voids between coarse aggregates and the total volume shrinks by roughly 35%. Multiplying wet volume by 1.54 gives the required dry loose material volume.",
  },
];

function buildSchema() {
  const pageUrl = `${SITE_URL}/concrete-calculator`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebApplication",
        name: "Concrete Calculator Nepal (Cement, Sand, Aggregate)",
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
          { "@type": "ListItem", position: 2, name: "Concrete Calculator", item: pageUrl },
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

export default function ConcreteCalculatorPage() {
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
                PCC &amp; RCC Mix Estimator
              </span>
              <span className="inline-block w-6 h-px bg-accent" />
            </div>
            <h1 className="text-3xl sm:text-5xl font-display font-bold text-white leading-[1.12] tracking-tight mb-4">
              Concrete Calculator (M10–M25)
            </h1>
            <p className="text-navy-200 text-base md:text-lg leading-relaxed">
              Instantly calculate <strong className="text-white">Cement bags, Sand (cft/m³), and Aggregate</strong> for slabs, beams, footings, and columns using Nepal construction standards.
            </p>
          </div>
          <MaterialCalculatorClient initialTab="concrete" />
        </div>
      </section>

      <section className="py-14 bg-white dark:bg-gray-950 border-t border-gray-100 dark:border-gray-800">
        <div className="container-erg space-y-10">
          <div>
            <h2 className="text-2xl font-display font-bold text-gray-900 dark:text-white mb-2">
              Concrete Material Quantity per 1 m³ (Quick Reference)
            </h2>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-5">
              Calculated with dry volume factor 1.54 and 50 kg cement bag = 0.0347 m³.
            </p>
            <div className="overflow-x-auto rounded-2xl border border-gray-200 dark:border-gray-800">
              <table className="w-full text-left text-sm">
                <thead className="bg-navy-50 dark:bg-navy-900/40 text-gray-800 dark:text-gray-200 text-xs uppercase tracking-wider">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Grade &amp; Ratio</th>
                    <th className="px-4 py-3 font-semibold">Typical Use</th>
                    <th className="px-4 py-3 font-semibold">Cement</th>
                    <th className="px-4 py-3 font-semibold">Sand</th>
                    <th className="px-4 py-3 font-semibold">Aggregate</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-800 text-gray-700 dark:text-gray-300">
                  {mixTable.map((row) => (
                    <tr key={row.grade} className="hover:bg-gray-50 dark:hover:bg-gray-900/50">
                      <td className="px-4 py-3 font-semibold text-gray-900 dark:text-white">{row.grade}</td>
                      <td className="px-4 py-3">{row.use}</td>
                      <td className="px-4 py-3 font-medium">{row.cement}</td>
                      <td className="px-4 py-3">{row.sand}</td>
                      <td className="px-4 py-3">{row.agg}</td>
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
                Concrete Calculation FAQs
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
              <Link href="/steel-weight-calculator" className="inline-flex items-center gap-1.5 rounded-xl border border-gray-300 dark:border-gray-700 px-4 py-2 text-xs font-semibold text-gray-800 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800">
                Steel Weight (BBS) Calculator <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <Link href="/septic-tank-calculator" className="inline-flex items-center gap-1.5 rounded-xl border border-gray-300 dark:border-gray-700 px-4 py-2 text-xs font-semibold text-gray-800 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800">
                Septic Tank Calculator <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
