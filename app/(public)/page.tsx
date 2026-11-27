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
import { prisma } from "@/lib/prisma";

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
    const rates = await prisma.districtRate.findMany({
      where: { status: "PUBLISHED" },
      take: 24,
      include: {
        district: { include: { province: { select: { name: true } } } },
        fiscalYear: { select: { year: true } },
      },
    });

    return rates
      .sort((a, b) => {
        const totalA =
          (a.downloadCount ?? 0) +
          (a.downloadCountAfter ?? 0) +
          (a.viewCount ?? 0) +
          (a.viewCountAfter ?? 0);
        const totalB =
          (b.downloadCount ?? 0) +
          (b.downloadCountAfter ?? 0) +
          (b.viewCount ?? 0) +
          (b.viewCountAfter ?? 0);
        return totalB - totalA;
      })
      .slice(0, 8);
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
      <GaneshPostPreview />
      <Features />
      <ContactSection />
    </>
  );
}
