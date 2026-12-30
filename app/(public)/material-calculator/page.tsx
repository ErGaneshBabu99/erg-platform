import type { Metadata } from "next";
import Link from "next/link";
import { buildMetadata, SITE_URL, SITE_NAME_FULL } from "@/lib/seo";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { MaterialCalculatorClient } from "@/components/tools/MaterialCalculatorClient";
import { CheckCircle2, HelpCircle, ArrowRight } from "lucide-react";

const baseMetadata = buildMetadata({
  title: "Construction Material & Steel Calculator – Concrete, Brick, Plaster, BBS",
  description:
    "Free civil engineering calculator for Nepal: calculate Cement, Sand, Aggregate for Concrete (M10–M25), Brickwork, Plaster, and Steel Rebar (D²/162) weight.",
  keywords: [
    "concrete calculator nepal",
    "cement sand aggregate calculator",
    "brickwork calculator nepal",
    "plaster quantity calculator",
    "steel weight calculator d2/162",
    "bar bending schedule calculator",
    "construction material estimator nepal",
    "boq material calculator",
  ],
  path: "/material-calculator",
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
  { label: "Material & Steel Calculator" },
];

const faqs = [
  {
    q: "How is cement, sand, and aggregate calculated for concrete?",
    a: "We multiply the wet concrete volume by 1.54 to get the dry volume, then divide it according to your selected mix ratio (e.g., M20 = 1 : 1.5 : 3) and convert cement volume using 1 bag (50 kg) = 0.0347 m³.",
  },
  {
    q: "What brick size is used in the Brickwork Calculator?",
    a: "It uses the standard Nepal chimney brick size (230 × 115 × 57 mm) with a 10 mm mortar joint and includes a 5% wastage allowance.",
  },
  {
    q: "How is steel rebar weight calculated?",
    a: "Rebar unit weight is calculated using the standard civil engineering formula D² / 162 (in kg per meter), where D is the bar diameter in millimeters.",
  },
];

function buildSchema() {
  const pageUrl = `${SITE_URL}/material-calculator`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebApplication",
        name: "Construction Material & Steel (BBS) Calculator",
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
          { "@type": "ListItem", position: 2, name: "Material & Steel Calculator", item: pageUrl },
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

export default function MaterialCalculatorPage() {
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
                Civil Site &amp; BOQ Estimator
              </span>
              <span className="inline-block w-6 h-px bg-accent" />
            </div>
            <h1 className="text-3xl sm:text-5xl font-display font-bold text-white leading-[1.12] tracking-tight mb-4">
              Material &amp; Steel Calculator
            </h1>
            <p className="text-navy-200 text-base md:text-lg leading-relaxed">
              Instantly estimate <strong className="text-white">Cement, Sand, Aggregate, Bricks</strong>,
              and <strong className="text-white">Steel Rebar (BBS)</strong> quantities for your site or BOQ.
            </p>
          </div>

          <MaterialCalculatorClient />
        </div>
      </section>

      <section className="py-16 bg-white dark:bg-gray-950 border-t border-gray-100 dark:border-gray-800">
        <div className="container-erg">
          <div className="rounded-2xl border border-gray-200 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-900/40 p-6 sm:p-8">
            <div className="flex items-center gap-2 mb-5">
              <HelpCircle className="w-5 h-5 text-navy-600 dark:text-blue-400" />
              <h2 className="text-xl font-display font-bold text-gray-900 dark:text-white">
                Engineering Formulas &amp; FAQs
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
                Check District Material Rates <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <Link href="/land-converter" className="inline-flex items-center gap-1.5 rounded-xl border border-gray-300 dark:border-gray-700 px-4 py-2 text-xs font-semibold text-gray-800 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800">
                Land Area Converter <ArrowRight className="w-3.5 h-3.5" />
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
