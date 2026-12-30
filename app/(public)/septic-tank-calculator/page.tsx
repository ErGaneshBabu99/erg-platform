import type { Metadata } from "next";
import Link from "next/link";
import { buildMetadata, SITE_URL, SITE_NAME_FULL } from "@/lib/seo";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { SepticTankCalculatorClient } from "@/components/tools/SepticTankCalculatorClient";
import { CheckCircle2, HelpCircle, ArrowRight, ShieldAlert } from "lucide-react";

const baseMetadata = buildMetadata({
  title: "Septic Tank & Soak Pit Calculator Nepal – Standard Size (IS 2470)",
  description:
    "Free septic tank and soak pit size calculator for Nepal. Calculate tank length, width, depth, 2-chamber split (2/3 & 1/3), capacity in liters, and soak pit diameter as per IS 2470 for 5, 10, 15, or 25+ users.",
  keywords: [
    "septic tank calculator nepal",
    "septic tank size for 10 users",
    "septic tank size calculator",
    "soak pit calculator nepal",
    "सेप्टिक ट्याङ्की साइज",
    "septic tank design as per is 2470",
    "standard septic tank size in feet nepal",
    "house septic tank dimension nepal",
    "septic tank capacity in liters",
    "baffle wall septic tank nepal",
  ],
  path: "/septic-tank-calculator",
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
  { label: "Septic Tank Calculator" },
];

const referenceTable = [
  { users: "5 Users (Small Family)", flow: "400 L/day", vol: "1.0 – 1.2 m³", size: "1.80 × 0.75 × 1.50 m (6' × 2'-6\" × 5')", soak: "Ø 1.0 m × 2.5 m" },
  { users: "10 Users (Medium House)", flow: "800 L/day", vol: "1.8 – 2.2 m³", size: "2.15 × 0.75 × 1.80 m (7' × 2'-6\" × 6')", soak: "Ø 1.3 m × 2.5 m" },
  { users: "15 Users (Joint Family)", flow: "1,200 L/day", vol: "2.7 – 3.2 m³", size: "2.60 × 0.85 × 1.80 m (8'-6\" × 2'-9\" × 6')", soak: "Ø 1.6 m × 2.5 m" },
  { users: "25 Users (Building / Hostel)", flow: "2,000 L/day", vol: "4.5 – 5.2 m³", size: "3.00 × 1.00 × 2.10 m (10' × 3'-3\" × 7')", soak: "Ø 2.6 m × 2.5 m" },
];

const faqs = [
  {
    q: "What is the standard septic tank size for a house in Nepal (5–10 users)?",
    a: "For a typical Nepali residential house with 5 to 10 users (assuming 100 LPCD water supply, 80% sewage flow, and 2-year desludging), the tank needs roughly 1.0 to 2.2 m³ of liquid capacity — usually around 6 ft × 2.5–3 ft × 5–6 ft (internal depth including 300 mm freeboard).",
  },
  {
    q: "How is the septic tank capacity calculated as per IS 2470?",
    a: "Total liquid volume equals Liquid Retention Volume (Daily Sewage Flow × Detention Time) plus Sludge Storage Volume (Users × 0.03 m³/person/year × Desludging Years). A freeboard of at least 0.3 m (300 mm) is added above the liquid level.",
  },
  {
    q: "Why should a septic tank have two chambers (2/3 and 1/3 split)?",
    a: "A baffle wall at 2/3 of the tank length creates a larger primary settling/digestion chamber and a smaller secondary clarification chamber. This prevents raw solids from escaping into the soak pit and extends the life of the soak pit.",
  },
  {
    q: "How far should a soak pit be from a drinking water well or boring?",
    a: "As per standard municipal and sanitation guidelines, keep the soak pit at least 15 meters away from any drinking water well, tube well, or boring, and at least 1.5–2 meters away from building foundations or property boundaries.",
  },
];

function buildSchema() {
  const pageUrl = `${SITE_URL}/septic-tank-calculator`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebApplication",
        name: "Septic Tank & Soak Pit Size Calculator Nepal",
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
          { "@type": "ListItem", position: 2, name: "Septic Tank Calculator", item: pageUrl },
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

export default function SepticTankCalculatorPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(buildSchema()) }}
      />

      <section className="relative overflow-hidden bg-navy-950">
        <div className="absolute inset-0 mesh-gradient animate-gradient-shift pointer-events-none" />
        <div className="absolute inset-0 pointer-events-none">
          <img
            src="/hero-bg1.png"
            alt=""
            className="absolute inset-0 w-full h-full object-cover opacity-[0.16]"
          />
          <div className="absolute inset-0 bg-navy-950/75" />
        </div>

        <div className="container-erg relative py-12 md:py-16">
          <Breadcrumb items={breadcrumbs} className="mb-6 text-navy-300" />

          <div className="text-center max-w-3xl mx-auto mb-10 animate-erg-fade-up">
            <div className="flex items-center justify-center gap-2.5 mb-4">
              <span className="inline-block w-6 h-px bg-accent" />
              <span className="text-accent text-xs font-semibold tracking-[0.18em] uppercase">
                IS 2470 &amp; Nepal Municipal Practice
              </span>
              <span className="inline-block w-6 h-px bg-accent" />
            </div>
            <h1 className="text-3xl sm:text-5xl font-display font-bold text-white leading-[1.12] tracking-tight mb-4">
              Septic Tank &amp; Soak Pit Calculator
            </h1>
            <p className="text-navy-200 text-base md:text-lg leading-relaxed">
              Calculate standard <strong className="text-white">Septic Tank dimensions</strong> (L × W × H),{" "}
              <strong className="text-white">2-chamber baffle split</strong>, and{" "}
              <strong className="text-white">Soak Pit diameter</strong> for houses and buildings in Nepal.
            </p>
          </div>

          <SepticTankCalculatorClient />
        </div>
      </section>

      {/* Quick Reference Table */}
      <section className="py-14 bg-white dark:bg-gray-950 border-t border-gray-100 dark:border-gray-800">
        <div className="container-erg space-y-10">
          <div>
            <h2 className="text-2xl font-display font-bold text-gray-900 dark:text-white mb-2">
              Standard Septic Tank Size Reference Table (Nepal)
            </h2>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-5">
              Quick guide assuming 100 LPCD water supply, 80% sewage flow, 1.5-day detention time, 2-year desludging, and normal loamy soil.
            </p>
            <div className="overflow-x-auto rounded-2xl border border-gray-200 dark:border-gray-800">
              <table className="w-full text-left text-sm">
                <thead className="bg-navy-50 dark:bg-navy-900/40 text-gray-800 dark:text-gray-200 text-xs uppercase tracking-wider">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Household / Building</th>
                    <th className="px-4 py-3 font-semibold">Daily Flow</th>
                    <th className="px-4 py-3 font-semibold">Required Volume</th>
                    <th className="px-4 py-3 font-semibold">Approx. Tank Size (L × W × H)</th>
                    <th className="px-4 py-3 font-semibold">Soak Pit (Loamy)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-800 text-gray-700 dark:text-gray-300">
                  {referenceTable.map((row) => (
                    <tr key={row.users} className="hover:bg-gray-50 dark:hover:bg-gray-900/50">
                      <td className="px-4 py-3 font-semibold text-gray-900 dark:text-white">{row.users}</td>
                      <td className="px-4 py-3">{row.flow}</td>
                      <td className="px-4 py-3">{row.vol}</td>
                      <td className="px-4 py-3 font-medium">{row.size}</td>
                      <td className="px-4 py-3">{row.soak}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Site Supervision Checklist */}
          <div className="rounded-2xl border border-amber-200 dark:border-amber-900/50 bg-amber-50/50 dark:bg-amber-950/20 p-6">
            <h2 className="flex items-center gap-2 text-lg font-display font-bold text-gray-900 dark:text-white mb-4">
              <ShieldAlert className="w-5 h-5 text-amber-600" />
              Important Construction Checklist (Site Tips)
            </h2>
            <ul className="grid gap-3 md:grid-cols-2 text-sm text-gray-700 dark:text-gray-300">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <span>Use <strong>100 mm PVC T-pipes</strong> at both inlet and outlet so floating scum does not block the flow.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <span>Provide a <strong>75–100 mm vent pipe</strong> extended above roof level with a cowl/mesh to release biogas safely.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <span>Waterproof internal walls with rich cement plaster (1:3) and waterproofing compound to stop groundwater seepage.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <span>Install accessible <strong>CI/RCC manhole covers</strong> over both chambers for periodic suction tanker desludging.</span>
              </li>
            </ul>
          </div>

          {/* FAQs & Internal Links */}
          <div className="rounded-2xl border border-gray-200 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-900/40 p-6 sm:p-8">
            <div className="flex items-center gap-2 mb-5">
              <HelpCircle className="w-5 h-5 text-navy-600 dark:text-blue-400" />
              <h2 className="text-xl font-display font-bold text-gray-900 dark:text-white">
                Septic Tank Design Formulas &amp; FAQs
              </h2>
            </div>
            <div className="grid gap-6 md:grid-cols-2">
              {faqs.map((f) => (
                <div key={f.q}>
                  <h3 className="flex items-start gap-2 text-sm font-semibold text-gray-900 dark:text-white">
                    <CheckCircle2 className="w-4 h-4 text-navy-600 dark:text-blue-400 shrink-0 mt-0.5" />
                    <span>{f.q}</span>
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400 pl-6 mt-1">
                    {f.a}
                  </p>
                </div>
              ))}
            </div>
            <div className="mt-6 pt-5 border-t border-gray-200 dark:border-gray-800 flex flex-wrap gap-3">
              <Link
                href="/material-calculator"
                className="inline-flex items-center gap-1.5 rounded-xl bg-navy-700 px-4 py-2 text-xs font-semibold text-white hover:bg-navy-800"
              >
                Material &amp; Steel Calculator <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <Link
                href="/district-rate"
                className="inline-flex items-center gap-1.5 rounded-xl border border-gray-300 dark:border-gray-700 px-4 py-2 text-xs font-semibold text-gray-800 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800"
              >
                Check 77 District Material Rates <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <Link
                href="/land-converter"
                className="inline-flex items-center gap-1.5 rounded-xl border border-gray-300 dark:border-gray-700 px-4 py-2 text-xs font-semibold text-gray-800 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800"
              >
                Land Area Converter <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
