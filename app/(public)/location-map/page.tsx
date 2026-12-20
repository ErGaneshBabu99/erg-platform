import type { Metadata } from "next";
import Link from "next/link";
import { buildMetadata, SITE_URL, SITE_NAME_FULL } from "@/lib/seo";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { LocationMapGenerator } from "@/components/location-map/LocationMapGeneratorLazy";
import { Layers, FileDown, Compass, CheckCircle2, HelpCircle, ArrowRight } from "lucide-react";

const baseMetadata = buildMetadata({
  title: "Study Area & Location Map Generator Nepal – Free GIS Ward Map",
  description:
    "Generate print-ready 4-panel Study Area & Location Maps for any ward in Nepal (all 77 districts & 753 municipalities). Free PDF, PNG & SVG export without QGIS or shapefiles.",
  keywords: [
    "study area map nepal",
    "location map generator nepal",
    "nepal gis location map",
    "nepal shapefile alternative",
    "ward boundary map nepal",
    "study area map for thesis nepal",
    "study area map for dpr",
    "study area map for eia iee nepal",
    "nepal municipality map pdf",
    "nepal district map generator",
    "nepal ward map svg png pdf",
    "limpiyadhura lipulekh kalapani nepal map",
    "qgis study area map nepal online",
    "अध्ययन क्षेत्र नक्सा नेपाल",
    "वडा नक्सा नेपाल",
    "नेपालको नक्सा PDF",
  ],
  path: "/location-map",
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
  { label: "Location Map Generator" },
];

const faqs = [
  {
    q: "How can I generate a Study Area Map in Nepal without QGIS or shapefiles?",
    a: "Simply type your municipality and ward number in the Quick Search box (for example, 'Phidim 12' or 'Kathmandu 10') or select your Province, District, Municipality, and Ward step by step. The tool automatically builds a 4-panel Study Area Map ready for PDF, PNG, or SVG download.",
  },
  {
    q: "Does the map use Nepal's official updated boundary (Limpiyadhura, Lipulekh, Kalapani)?",
    a: "Yes. Panel 1 (the Nepal national overview map) uses Nepal's official updated political and administrative boundary including Limpiyadhura, Lipulekh, and Kalapani across all 7 provinces and 77 districts.",
  },
  {
    q: "Which formats are supported for reports, theses, and GIS?",
    a: "You can export a landscape 11×8.5-inch print-ready PDF for DPRs, EIA/IEE reports, and academic theses; a high-resolution 3× PNG image for Word/LaTeX documents; or an editable vector SVG file for Illustrator, Inkscape, or QGIS layouts.",
  },
  {
    q: "Are all 77 districts and 753 local levels of Nepal included?",
    a: "Yes. Every province, all 77 districts, all 753 municipalities/rural municipalities (Gaunpalika, Nagarpalika, Upamahanagarpalika, Mahanagarpalika), and their respective wards are included.",
  },
  {
    q: "Is this Study Area Map Generator free for engineers, students, and researchers?",
    a: "Yes, it is 100% free with no login or registration required. You can also add an optional Project Name to appear in the map footer and share the generated URL directly with your team.",
  },
];

function buildLocationMapSchema() {
  const pageUrl = `${SITE_URL}/location-map`;

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebApplication",
        name: "Nepal Study Area & Location Map Generator",
        url: pageUrl,
        applicationCategory: "UtilitiesApplication",
        operatingSystem: "Any",
        isAccessibleForFree: true,
        inLanguage: "en",
        provider: {
          "@type": "Organization",
          name: SITE_NAME_FULL,
          url: SITE_URL,
        },
        spatialCoverage: {
          "@type": "Place",
          name: "Nepal",
          geo: {
            "@type": "GeoCoordinates",
            latitude: 28.3949,
            longitude: 84.124,
          },
        },
        description:
          "Free online GIS tool to generate 4-panel Study Area & Location Maps for any ward across all 77 districts and 753 municipalities of Nepal. Export as PDF, PNG, or SVG without QGIS or shapefiles.",
        featureList: [
          "4-panel Study Area Map (Nepal → District → Municipality → Ward)",
          "Coverage of all 77 districts, 753 municipalities, and all wards of Nepal",
          "Official Nepal map including Limpiyadhura, Lipulekh, and Kalapani",
          "Instant PDF, high-resolution PNG, and vector SVG download",
          "Quick search by municipality and ward number",
          "Shareable URL preserving selected ward and project title",
        ],
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
          { "@type": "ListItem", position: 2, name: "Location Map Generator", item: pageUrl },
        ],
      },
      {
        "@type": "FAQPage",
        mainEntity: faqs.map((item) => ({
          "@type": "Question",
          name: item.q,
          acceptedAnswer: {
            "@type": "Answer",
            text: item.a,
          },
        })),
      },
    ],
  };
}

export default function LocationMapPage() {
  const jsonLd = buildLocationMapSchema();

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Hero + Interactive Map Generator */}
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

        <div className="absolute top-10 right-[8%] w-72 h-72 bg-accent/10 rounded-full blur-3xl animate-float pointer-events-none" />
        <div className="absolute bottom-0 left-[5%] w-80 h-80 bg-navy-500/20 rounded-full blur-3xl animate-float-slow pointer-events-none" />

        <div className="container-erg relative py-12 md:py-16">
          <Breadcrumb items={breadcrumbs} className="mb-6 text-navy-300" />

          <div className="text-center max-w-3xl mx-auto mb-10 animate-erg-fade-up">
            <div className="flex items-center justify-center gap-2.5 mb-4">
              <span className="inline-block w-6 h-px bg-accent" />
              <span className="text-accent text-xs font-semibold tracking-[0.18em] uppercase">
                Free GIS Study Area Tool · All 77 Districts
              </span>
              <span className="inline-block w-6 h-px bg-accent" />
            </div>
            <h1 className="text-3xl sm:text-5xl font-display font-bold text-white leading-[1.12] tracking-tight mb-4">
              Study Area &amp; Location Map Generator
            </h1>
            <p className="text-navy-200 text-base md:text-lg leading-relaxed">
              Skip hunting for Nepal shapefiles or opening QGIS. Pick any province, district,
              municipality, and ward to generate a report-ready 4-panel Location Map in seconds —
              free to download as <strong className="text-white">PDF, PNG, or SVG</strong>.
            </p>
          </div>

          <div className="animate-erg-scale-in" style={{ animationDelay: "0.08s" }}>
            <LocationMapGenerator />
          </div>
        </div>
      </section>

      {/* What's Inside + How It Works (SEO & GEO Structured Content) */}
      <section className="py-16 bg-white dark:bg-gray-950 border-t border-gray-100 dark:border-gray-800">
        <div className="container-erg">
          <div className="max-w-2xl mb-10">
            <p className="text-xs font-semibold text-navy-600 dark:text-blue-400 uppercase tracking-widest mb-2">
              Built for Engineers, Researchers &amp; Students
            </p>
            <h2 className="text-2xl sm:text-3xl font-display font-bold text-gray-900 dark:text-white">
              What You Get in Every 4-Panel Study Area Map
            </h2>
            <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
              Designed for DPRs, EIA/IEE reports, municipal proposals, and academic theses in Nepal.
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-3 mb-14">
            <div className="rounded-2xl border border-gray-200 dark:border-gray-800 bg-gray-50/70 dark:bg-gray-900/60 p-6">
              <div className="w-10 h-10 rounded-xl bg-navy-100 dark:bg-navy-900/60 text-navy-700 dark:text-blue-400 flex items-center justify-center mb-4">
                <Layers className="w-5 h-5" />
              </div>
              <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
                4-Level Administrative Hierarchy
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
                Automatically renders Nepal (with Limpiyadhura, Lipulekh &amp; Kalapani), your
                selected District, Municipality/Rural Municipality, and highlighted Ward boundary
                in one clean layout.
              </p>
            </div>

            <div className="rounded-2xl border border-gray-200 dark:border-gray-800 bg-gray-50/70 dark:bg-gray-900/60 p-6">
              <div className="w-10 h-10 rounded-xl bg-navy-100 dark:bg-navy-900/60 text-navy-700 dark:text-blue-400 flex items-center justify-center mb-4">
                <Compass className="w-5 h-5" />
              </div>
              <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
                Cartographic Elements Included
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
                Includes North arrow, approximate scale bar, legend, national parks/reserves context,
                neighboring ward labels, and an optional custom Project Name footer.
              </p>
            </div>

            <div className="rounded-2xl border border-gray-200 dark:border-gray-800 bg-gray-50/70 dark:bg-gray-900/60 p-6">
              <div className="w-10 h-10 rounded-xl bg-navy-100 dark:bg-navy-900/60 text-navy-700 dark:text-blue-400 flex items-center justify-center mb-4">
                <FileDown className="w-5 h-5" />
              </div>
              <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
                PDF, HD PNG &amp; Vector SVG
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
                Download a landscape 11×8.5&Prime; PDF for reports, crisp 3× PNG for Word/Docs,
                or editable SVG if you want to add site coordinates or labels in Illustrator/Inkscape.
              </p>
            </div>
          </div>

          {/* FAQ Section */}
          <div className="rounded-2xl border border-gray-200 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-900/40 p-6 sm:p-8">
            <div className="flex items-center gap-2.5 mb-6">
              <HelpCircle className="w-5 h-5 text-navy-600 dark:text-blue-400" />
              <h2 className="text-xl sm:text-2xl font-display font-bold text-gray-900 dark:text-white">
                Frequently Asked Questions
              </h2>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              {faqs.map((item) => (
                <div key={item.q} className="space-y-1.5">
                  <h3 className="flex items-start gap-2 text-sm font-semibold text-gray-900 dark:text-white">
                    <CheckCircle2 className="w-4 h-4 text-navy-600 dark:text-blue-400 shrink-0 mt-0.5" />
                    <span>{item.q}</span>
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed pl-6">
                    {item.a}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-8 pt-6 border-t border-gray-200 dark:border-gray-800 flex flex-wrap items-center justify-between gap-4">
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Preparing a full engineering report or BOQ? Explore our other free tools:
              </p>
              <div className="flex flex-wrap gap-3">
                <Link
                  href="/district-rate"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-navy-700 px-4 py-2 text-xs font-semibold text-white transition hover:bg-navy-800"
                >
                  District Rate Database
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
                <Link
                  href="/report-check"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-gray-300 dark:border-gray-700 px-4 py-2 text-xs font-semibold text-gray-800 dark:text-gray-200 transition hover:bg-gray-100 dark:hover:bg-gray-800"
                >
                  AI Report Reviewer
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
