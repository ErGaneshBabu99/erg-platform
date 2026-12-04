import type { Metadata } from "next";
import Link from "next/link";
import { buildMetadata, SITE_URL, SITE_NAME_FULL } from "@/lib/seo";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { LandConverterClient } from "@/components/tools/LandConverterClient";
import { CheckCircle2, HelpCircle, ArrowRight } from "lucide-react";

const baseMetadata = buildMetadata({
  title: "Nepal Land Area Converter – Ropani, Aana, Bigha, Kattha to Sq.ft",
  description:
    "Convert Nepal land area units instantly: Ropani, Aana, Paisa, Daam, Bigha, Kattha, Dhur, Sq.ft, Sq.m, Hectare & Acre with built-in land price calculator.",
  keywords: [
    "land area converter nepal",
    "ropani to sq ft",
    "aana to sq ft",
    "bigha to kattha nepal",
    "ropani to bigha converter",
    "kattha to dhur nepal",
    "nepal land measurement calculator",
    "जग्गा नापजाँच नेपाल",
    "रोपनी आना पैसा दाम",
    "बिघा कठ्ठा धुर",
  ],
  path: "/land-converter",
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
  { label: "Land Area Converter" },
];

const faqs = [
  {
    q: "How many square feet are in 1 Ropani and 1 Aana in Nepal?",
    a: "In Nepal, 1 Ropani equals 5,476 sq.ft (508.74 m²). Since 1 Ropani = 16 Aana, 1 Aana equals 342.25 sq.ft (31.80 m²).",
  },
  {
    q: "How many square feet are in 1 Bigha, 1 Kattha, and 1 Dhur?",
    a: "In Nepal's Terai measurement system, 1 Bigha = 20 Kattha = 72,900 sq.ft (6,772.63 m²), 1 Kattha = 20 Dhur = 3,645 sq.ft, and 1 Dhur = 182.25 sq.ft.",
  },
  {
    q: "How many Aana is 1 Kattha?",
    a: "1 Kattha (3,645 sq.ft) equals approximately 10.65 Aana (10 Aana, 2 Paisa, 2.4 Daam).",
  },
  {
    q: "Can I calculate total land price with this tool?",
    a: "Yes. Enter the rate per Aana, Ropani, Kattha, Dhur, Bigha, Sq.ft, or Sq.m in the Valuation section to get the instant total price in NPR (with Lakh/Crore formatting).",
  },
];

function buildSchema() {
  const pageUrl = `${SITE_URL}/land-converter`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebApplication",
        name: "Nepal Land Area & Valuation Converter",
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
          { "@type": "ListItem", position: 2, name: "Land Area Converter", item: pageUrl },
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

export default function LandConverterPage() {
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
                Nepal Standard Survey Units
              </span>
              <span className="inline-block w-6 h-px bg-accent" />
            </div>
            <h1 className="text-3xl sm:text-5xl font-display font-bold text-white leading-[1.12] tracking-tight mb-4">
              Nepal Land Area Converter
            </h1>
            <p className="text-navy-200 text-base md:text-lg leading-relaxed">
              Convert <strong className="text-white">Ropani–Aana–Paisa–Daam</strong>,{" "}
              <strong className="text-white">Bigha–Kattha–Dhur</strong>, Sq.ft, Sq.m, Hectare &amp; Acre
              instantly — with built-in NPR land valuation.
            </p>
          </div>

          <LandConverterClient />
        </div>
      </section>

      <section className="py-16 bg-white dark:bg-gray-950 border-t border-gray-100 dark:border-gray-800">
        <div className="container-erg">
          <div className="grid gap-8 lg:grid-cols-2 mb-12">
            <div className="rounded-2xl border border-gray-200 dark:border-gray-800 p-6">
              <h2 className="text-lg font-display font-bold text-gray-900 dark:text-white mb-4">
                Quick Reference: Nepal Land Units
              </h2>
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="text-xs uppercase text-gray-500 border-b border-gray-200 dark:border-gray-800">
                    <tr>
                      <th className="py-2 pr-4">Unit</th>
                      <th className="py-2 pr-4">Sub-units</th>
                      <th className="py-2 pr-4">Sq. Feet</th>
                      <th className="py-2">Sq. Meter</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 dark:divide-gray-800 text-gray-700 dark:text-gray-300">
                    <tr><td className="py-2.5 font-medium">1 Ropani</td><td>16 Aana</td><td>5,476</td><td>508.74</td></tr>
                    <tr><td className="py-2.5 font-medium">1 Aana</td><td>4 Paisa</td><td>342.25</td><td>31.80</td></tr>
                    <tr><td className="py-2.5 font-medium">1 Paisa</td><td>4 Daam</td><td>85.56</td><td>7.95</td></tr>
                    <tr><td className="py-2.5 font-medium">1 Daam</td><td>—</td><td>21.39</td><td>1.99</td></tr>
                    <tr><td className="py-2.5 font-medium">1 Bigha</td><td>20 Kattha</td><td>72,900</td><td>6,772.63</td></tr>
                    <tr><td className="py-2.5 font-medium">1 Kattha</td><td>20 Dhur</td><td>3,645</td><td>338.63</td></tr>
                    <tr><td className="py-2.5 font-medium">1 Dhur</td><td>—</td><td>182.25</td><td>16.93</td></tr>
                  </tbody>
                </table>
              </div>
            </div>

            <div className="rounded-2xl border border-gray-200 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-900/40 p-6">
              <div className="flex items-center gap-2 mb-4">
                <HelpCircle className="w-5 h-5 text-navy-600 dark:text-blue-400" />
                <h2 className="text-lg font-display font-bold text-gray-900 dark:text-white">
                  Frequently Asked Questions
                </h2>
              </div>
              <div className="space-y-4">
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
              <div className="mt-6 pt-4 border-t border-gray-200 dark:border-gray-800 flex flex-wrap gap-3">
                <Link href="/material-calculator" className="inline-flex items-center gap-1.5 rounded-xl bg-navy-700 px-4 py-2 text-xs font-semibold text-white hover:bg-navy-800">
                  Material &amp; Steel Calculator <ArrowRight className="w-3.5 h-3.5" />
                </Link>
                <Link href="/location-map" className="inline-flex items-center gap-1.5 rounded-xl border border-gray-300 dark:border-gray-700 px-4 py-2 text-xs font-semibold text-gray-800 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800">
                  Study Area Map Generator <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
