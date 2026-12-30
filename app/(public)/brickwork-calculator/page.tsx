import type { Metadata } from "next";
import Link from "next/link";
import { buildMetadata, SITE_URL, SITE_NAME_FULL } from "@/lib/seo";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { MaterialCalculatorClient } from "@/components/tools/MaterialCalculatorClient";
import { CheckCircle2, HelpCircle, ArrowRight } from "lucide-react";

const baseMetadata = buildMetadata({
  title: "Brickwork Calculator Nepal – Bricks, Cement & Sand Quantity",
  description:
    "Free brickwork calculator for Nepal using standard chimney brick size (230×115×57 mm) with 10 mm mortar joint and 5% wastage. Calculate bricks, cement bags, and sand for 9-inch (230 mm) and 4.5-inch (115 mm) walls.",
  keywords: [
    "brickwork calculator nepal",
    "number of bricks in 1 cubic meter nepal",
    "brick quantity calculator in feet",
    "9 inch wall brick calculation",
    "4.5 inch partition wall brick calculation",
    "इँटा हिसाब क्याल्कुलेटर",
    "brick mortar cement sand calculator nepal",
  ],
  path: "/brickwork-calculator",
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
  { label: "Brickwork Calculator" },
];

const brickTable = [
  { wall: "230 mm (9-inch) Outer Wall", bricks: "~498 nos/m³ (523 w/ 5% wastage)", ratio: "1 : 5 Mortar", cement: "~1.4 – 1.7 bags/m³" },
  { wall: "115 mm (4.5-inch) Partition Wall", bricks: "~57 nos/m² (~5.3 nos/sq.ft)", ratio: "1 : 4 Mortar", cement: "~0.22 bags/m²" },
];

const faqs = [
  {
    q: "How many Nepali bricks are needed per 1 m³ of brickwork?",
    a: "Standard Nepal chimney brick is 230 × 115 × 57 mm. Adding a 10 mm mortar joint gives 240 × 125 × 67 mm (0.00201 m³ per brick), so 1 m³ requires about 498 bricks (roughly 523 bricks including 5% breakage/wastage).",
  },
  {
    q: "How many bricks are needed in 1 sq. ft. of wall in Nepal?",
    a: "A 9-inch (230 mm) wall needs approximately 10.5 to 11 bricks per sq. ft., while a 4.5-inch (115 mm) partition wall requires around 5.3 to 5.5 bricks per sq. ft. including wastage.",
  },
  {
    q: "Which mortar ratio is recommended for brickwork in Nepal?",
    a: "1 : 4 (cement : sand) is standard for 115 mm (half-brick) partition walls for higher strength, while 1 : 5 or 1 : 6 is commonly used for 230 mm (full-brick) load-bearing or infill walls.",
  },
];

function buildSchema() {
  const pageUrl = `${SITE_URL}/brickwork-calculator`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebApplication",
        name: "Brickwork & Mortar Calculator Nepal",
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
          { "@type": "ListItem", position: 2, name: "Brickwork Calculator", item: pageUrl },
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

export default function BrickworkCalculatorPage() {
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
                Nepal Standard Brick (230×115×57 mm)
              </span>
              <span className="inline-block w-6 h-px bg-accent" />
            </div>
            <h1 className="text-3xl sm:text-5xl font-display font-bold text-white leading-[1.12] tracking-tight mb-4">
              Brickwork &amp; Mortar Calculator
            </h1>
            <p className="text-navy-200 text-base md:text-lg leading-relaxed">
              Calculate total <strong className="text-white">Bricks (with 5% wastage), Cement bags, and Sand</strong> for 9-inch (230 mm) and 4.5-inch (115 mm) walls.
            </p>
          </div>
          <MaterialCalculatorClient initialTab="brick" />
        </div>
      </section>

      <section className="py-14 bg-white dark:bg-gray-950 border-t border-gray-100 dark:border-gray-800">
        <div className="container-erg space-y-10">
          <div>
            <h2 className="text-2xl font-display font-bold text-gray-900 dark:text-white mb-2">
              Brickwork Quick Reference (Nepal Chimney Brick)
            </h2>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-5">
              Always deduct window, door, and ventilator openings from gross wall area before ordering bricks.
            </p>
            <div className="overflow-x-auto rounded-2xl border border-gray-200 dark:border-gray-800">
              <table className="w-full text-left text-sm">
                <thead className="bg-navy-50 dark:bg-navy-900/40 text-gray-800 dark:text-gray-200 text-xs uppercase tracking-wider">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Wall Type</th>
                    <th className="px-4 py-3 font-semibold">Brick Requirement</th>
                    <th className="px-4 py-3 font-semibold">Recommended Mortar</th>
                    <th className="px-4 py-3 font-semibold">Approx. Cement</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-800 text-gray-700 dark:text-gray-300">
                  {brickTable.map((row) => (
                    <tr key={row.wall} className="hover:bg-gray-50 dark:hover:bg-gray-900/50">
                      <td className="px-4 py-3 font-semibold text-gray-900 dark:text-white">{row.wall}</td>
                      <td className="px-4 py-3">{row.bricks}</td>
                      <td className="px-4 py-3">{row.ratio}</td>
                      <td className="px-4 py-3 font-medium">{row.cement}</td>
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
                Brickwork Estimation FAQs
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
                Check District Brick &amp; Cement Rates <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <Link href="/plaster-calculator" className="inline-flex items-center gap-1.5 rounded-xl border border-gray-300 dark:border-gray-700 px-4 py-2 text-xs font-semibold text-gray-800 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800">
                Plaster Calculator <ArrowRight className="w-3.5 h-3.5" />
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
