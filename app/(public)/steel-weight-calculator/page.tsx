import type { Metadata } from "next";
import Link from "next/link";
import { buildMetadata, SITE_URL, SITE_NAME_FULL } from "@/lib/seo";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { MaterialCalculatorClient } from "@/components/tools/MaterialCalculatorClient";
import { CheckCircle2, HelpCircle, ArrowRight } from "lucide-react";

const baseMetadata = buildMetadata({
  title: "Steel Weight & BBS Calculator Nepal – Rebar Weight Formula (D²/162)",
  description:
    "Free TMT steel rebar weight and Bar Bending Schedule (BBS) calculator using D²/162 formula. Calculate exact kg/m, total kg, and metric tons (MT) for 8mm, 10mm, 12mm, 16mm, 20mm, and 25mm bars in Nepal.",
  keywords: [
    "steel weight calculator d2/162",
    "rebar weight calculator nepal",
    "bar bending schedule calculator nepal",
    "tmt bar weight chart nepal",
    "12mm rod weight per meter",
    "16mm dandi weight nepal",
    "डन्डीको तौल हिसाब",
    "steel reinforcement calculator boq",
  ],
  path: "/steel-weight-calculator",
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
  { label: "Steel Weight & BBS Calculator" },
];

const steelTable = [
  { dia: "8 mm", perM: "0.395 kg/m", per12m: "4.74 kg", use: "Stirrups / Ties / Slab Distribution" },
  { dia: "10 mm", perM: "0.617 kg/m", per12m: "7.41 kg", use: "Slab Main Bars / Stirrups" },
  { dia: "12 mm", perM: "0.889 kg/m", per12m: "10.67 kg", use: "Beams / Footings / Lintels / Columns" },
  { dia: "16 mm", perM: "1.580 kg/m", per12m: "18.96 kg", use: "Columns / Main Beam Bars" },
  { dia: "20 mm", perM: "2.469 kg/m", per12m: "29.63 kg", use: "Heavy Columns / Beams" },
  { dia: "25 mm", perM: "3.858 kg/m", per12m: "46.30 kg", use: "Commercial RCC Structures / Bridges" },
];

const faqs = [
  {
    q: "What is the formula to calculate steel rebar weight per meter?",
    a: "Use the standard civil engineering formula W = D² / 162 (in kg per meter), where D is the nominal bar diameter in millimeters. For example, for a 12 mm bar: 12 × 12 / 162 = 0.889 kg/m.",
  },
  {
    q: "How much does one 12-meter rod of 12 mm or 16 mm TMT steel weigh?",
    a: "A standard 12-meter rod of 12 mm steel weighs approximately 10.67 kg, while a 12-meter rod of 16 mm steel weighs approximately 18.96 kg.",
  },
  {
    q: "Does BBS weight include lapping and wastage?",
    a: "This calculator gives the theoretical net steel weight. For site procurement and BOQ estimates in Nepal, add roughly 5–10% extra to cover lapping length, hooks, bends, and cutting wastage.",
  },
];

function buildSchema() {
  const pageUrl = `${SITE_URL}/steel-weight-calculator`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebApplication",
        name: "Steel Rebar Weight & BBS Calculator Nepal",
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
          { "@type": "ListItem", position: 2, name: "Steel Weight & BBS Calculator", item: pageUrl },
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

export default function SteelWeightCalculatorPage() {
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
                TMT Rebar &amp; BBS Estimator (D² / 162)
              </span>
              <span className="inline-block w-6 h-px bg-accent" />
            </div>
            <h1 className="text-3xl sm:text-5xl font-display font-bold text-white leading-[1.12] tracking-tight mb-4">
              Steel Weight &amp; BBS Calculator
            </h1>
            <p className="text-navy-200 text-base md:text-lg leading-relaxed">
              Add multiple bar diameters (8 mm–32 mm) and lengths in <strong className="text-white">meters or feet</strong> to calculate exact <strong className="text-white">kg and Metric Tons (MT)</strong>.
            </p>
          </div>
          <MaterialCalculatorClient initialTab="steel" />
        </div>
      </section>

      <section className="py-14 bg-white dark:bg-gray-950 border-t border-gray-100 dark:border-gray-800">
        <div className="container-erg space-y-10">
          <div>
            <h2 className="text-2xl font-display font-bold text-gray-900 dark:text-white mb-2">
              Standard TMT Steel Bar Unit Weight Chart (Nepal)
            </h2>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-5">
              Based on the standard civil engineering formula D² / 162 (kg/m) and standard 12 m bar length.
            </p>
            <div className="overflow-x-auto rounded-2xl border border-gray-200 dark:border-gray-800">
              <table className="w-full text-left text-sm">
                <thead className="bg-navy-50 dark:bg-navy-900/40 text-gray-800 dark:text-gray-200 text-xs uppercase tracking-wider">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Bar Diameter</th>
                    <th className="px-4 py-3 font-semibold">Weight / Meter</th>
                    <th className="px-4 py-3 font-semibold">Weight / 12 m Rod</th>
                    <th className="px-4 py-3 font-semibold">Common Structural Use</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-800 text-gray-700 dark:text-gray-300">
                  {steelTable.map((row) => (
                    <tr key={row.dia} className="hover:bg-gray-50 dark:hover:bg-gray-900/50">
                      <td className="px-4 py-3 font-semibold text-gray-900 dark:text-white">{row.dia}</td>
                      <td className="px-4 py-3 font-medium">{row.perM}</td>
                      <td className="px-4 py-3">{row.per12m}</td>
                      <td className="px-4 py-3">{row.use}</td>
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
                Steel Rebar &amp; BBS FAQs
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
                Check District Steel Rebar Rates <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <Link href="/concrete-calculator" className="inline-flex items-center gap-1.5 rounded-xl border border-gray-300 dark:border-gray-700 px-4 py-2 text-xs font-semibold text-gray-800 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800">
                Concrete Calculator <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <Link href="/norms" className="inline-flex items-center gap-1.5 rounded-xl border border-gray-300 dark:border-gray-700 px-4 py-2 text-xs font-semibold text-gray-800 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800">
                Norms 2083 (Rate Analysis) <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
