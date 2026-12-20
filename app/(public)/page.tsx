import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";
import { Hero } from "@/components/home/hero";
import { FounderSection } from "@/components/home/founder-section";
import { AboutMe } from "@/components/home/about-me";
import { LatestRates } from "@/components/home/latest-rates";
import GaneshPostPreview from "@/components/home/ganesh-post-preview";
import { Features } from "@/components/home/features";
import { ContactSection } from "@/components/home/contact-section";
import { AllDistrictsDirectory } from "@/components/district/all-districts-directory";
import { LocationMapGenerator } from "@/components/location-map/LocationMapGeneratorLazy";
import Link from "next/link";
import { ArrowRight, MapPin } from "lucide-react";
import { prisma, withDbTimeout } from "@/lib/prisma";

export const metadata: Metadata = buildMetadata({
  title: "District Rate Nepal – All 77 Districts | ER G Platform",
  description:
    "Download official district rates for all 77 districts of Nepal. Free PDF, updated for fiscal year 2083/84. Search by province, district, or fiscal year.",
  keywords: [
    "district rate nepal",
    "district rate all 77 districts nepal",
    "district rate pdf download nepal",
    "official district rate nepal",
    "jilla dar rate nepal",
    "जिल्ला दररेट",
    "जिल्ला दर रेट",
    "जिल्ला दररेट PDF",
    "district rate 2083 84",
    "construction district rate nepal",
    "district rate free download",
  ],
  path: "/",
});

export const revalidate = 3600;

async function getLatestRates() {
  try {
    return await withDbTimeout(
      prisma.districtRate.findMany({
        where: { status: "PUBLISHED" },
        orderBy: [
          { downloadCountAfter: "desc" },
          { downloadCount: "desc" },
          { publishedAt: "desc" },
        ],
        take: 8,
        include: {
          district: { include: { province: { select: { name: true } } } },
          fiscalYear: { select: { year: true } },
        },
      }),
      [],
      2500
    );
  } catch {
    return [];
  }
}

export default async function HomePage() {
  const latestRates = await getLatestRates();

  return (
    <>
      <Hero />
      <FounderSection />
      <AboutMe />
      <LatestRates rates={latestRates as any} />
      <div className="container-erg my-8">
        <AllDistrictsDirectory />
      </div>
      <section className="py-12 bg-slate-950/40 border-y border-slate-800/60">
        <div className="container-erg">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-amber-400 uppercase tracking-widest mb-2">
                <MapPin className="w-3.5 h-3.5" />
                Free GIS Tool
              </div>
              <h2 className="text-2xl md:text-3xl font-display font-bold text-white">
                Nepal Study Area &amp; Location Map Generator
              </h2>
              <p className="text-sm text-slate-400 mt-1 max-w-2xl">
                Generate print-ready 4-panel ward &amp; project coordinate maps for all 77 districts &amp; 753 municipalities (PDF, PNG &amp; SVG).
              </p>
            </div>
            <Link
              href="/location-map"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-amber-400 hover:text-amber-300 shrink-0"
            >
              Open Full Page <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <LocationMapGenerator />
        </div>
      </section>
      <GaneshPostPreview />
      <Features />
      <ContactSection />
    </>
  );
}
