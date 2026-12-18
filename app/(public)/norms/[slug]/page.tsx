import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  FileText,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  BookOpen,
  ShieldCheck,
  Calculator,
} from "lucide-react";
import { buildMetadata, SITE_URL } from "@/lib/seo";
import { NORMS_CATEGORIES, getNormBySlug } from "@/lib/norms-data";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { NormsPageTracker } from "@/components/norms/norms-analytics-tracker";
import { NormsDownloadActions } from "@/components/norms/norms-download-actions";
import { NormsExcelBox } from "@/components/norms/norms-excel-box";

export async function generateStaticParams() {
  return NORMS_CATEGORIES.map((n) => ({ slug: n.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const norm = getNormBySlug(slug);
  if (!norm) {
    return buildMetadata({
      title: "Norms Not Found",
      description: "The requested Rate Analysis Norms document could not be found.",
      path: `/norms/${slug}`,
      noIndex: true,
    });
  }

  return buildMetadata({
    title: norm.seoTitle,
    description: norm.seoDescription,
    keywords: norm.keywords,
    path: `/norms/${norm.slug}`,
  });
}

export default async function NormCategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const norm = getNormBySlug(slug);
  if (!norm) notFound();

  const otherNorms = NORMS_CATEGORIES.filter((n) => n.slug !== norm.slug);
  const canonicalPageUrl = `${SITE_URL}/norms/${norm.slug}`;
  const pdfEndpointUrl = `${SITE_URL}/api/norms/pdf/${norm.slug}?mode=download`;

  const breadcrumbs = [
    { label: "Home", href: "/" },
    { label: "Norms 2083", href: "/norms" },
    { label: norm.shortTitle, href: `/norms/${norm.slug}` },
  ];

  const documentSchema = {
    "@context": "https://schema.org",
    "@type": "DigitalDocument",
    name: norm.title,
    alternateName: norm.titleNp,
    description: norm.seoDescription,
    url: canonicalPageUrl,
    encodingFormat: "application/pdf",
    inLanguage: ["en", "ne"],
    publisher: {
      "@type": "Organization",
      name: "ER G – Engineering Hub Nepal",
      url: SITE_URL,
    },
    author: {
      "@type": "Organization",
      name: norm.department,
    },
  };

  const datasetSchema = {
    "@context": "https://schema.org",
    "@type": "Dataset",
    name: `${norm.title} (${norm.titleNp})`,
    description: norm.seoDescription,
    url: canonicalPageUrl,
    keywords: norm.keywords,
    creator: {
      "@type": "Organization",
      name: norm.department,
    },
    publisher: {
      "@type": "Organization",
      name: "ER G – Engineering Hub Nepal",
      url: SITE_URL,
    },
    temporalCoverage: norm.fiscalYear,
    distribution: [
      {
        "@type": "DataDownload",
        encodingFormat: "application/pdf",
        contentUrl: pdfEndpointUrl,
      },
    ],
  };

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: norm.faqs.map((faq) => ({
      "@type": "Question",
      name: faq.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.a,
      },
    })),
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
      { "@type": "ListItem", position: 2, name: "Norms 2083", item: `${SITE_URL}/norms` },
      { "@type": "ListItem", position: 3, name: norm.shortTitle, item: canonicalPageUrl },
    ],
  };

  return (
    <>
      <NormsPageTracker slug={norm.slug} />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(documentSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(datasetSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />

      {/* Hero Header */}
      <div className="bg-gradient-to-br from-navy-950 to-navy-800 py-12 px-4">
        <div className="container-erg">
          <Breadcrumb items={breadcrumbs} className="mb-4 text-navy-300" />

          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-400/30 text-amber-300 text-xs font-bold uppercase tracking-wider mb-3">
            <ShieldCheck className="w-3.5 h-3.5" />
            {norm.badgeText} • {norm.fiscalYear}
          </div>

          <h1 className="text-2xl sm:text-3xl md:text-4xl font-display font-bold text-white leading-tight max-w-4xl">
            {norm.title}
          </h1>
          <p className="mt-2 text-amber-300 font-medium text-base sm:text-lg">
            {norm.titleNp} — {norm.departmentNp}
          </p>
          <p className="mt-3 text-navy-200 text-sm sm:text-base max-w-3xl leading-relaxed">
            {norm.heroSummary}
          </p>
        </div>
      </div>

      {/* Content */}
      <div className="container-erg py-10">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Column */}
          <div className="lg:col-span-2 space-y-6">
            {/* Download & Preview Card */}
            <div className="card-base p-6">
              <div className="flex items-center gap-4 mb-5">
                <div className="w-14 h-14 bg-red-50 dark:bg-red-900/20 rounded-2xl flex items-center justify-center shrink-0">
                  <FileText className="w-7 h-7 text-red-500" />
                </div>
                <div>
                  <div className="font-bold text-gray-900 dark:text-white">
                    {norm.title}
                  </div>
                  <div className="text-sm text-gray-500 dark:text-gray-400">
                    Original Official PDF · {norm.fileSizeLabel} · Free Download &amp; Online Preview
                  </div>
                </div>
              </div>

              <NormsDownloadActions
                slug={norm.slug}
                title={norm.title}
                releaseAssetName={norm.releaseAssetName}
                fileSizeLabel={norm.fileSizeLabel}
              />
            </div>

            {/* Overview */}
            <section className="card-base p-6 space-y-3">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                About {norm.shortTitle} (2083)
              </h2>
              <p className="text-sm font-medium text-navy-700 dark:text-blue-300 leading-relaxed">
                {norm.heroSummaryNp}
              </p>
              {norm.overview.map((para, idx) => (
                <p key={idx} className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
                  {para}
                </p>
              ))}
            </section>

            {/* Key Chapters Covered */}
            <section className="card-base p-6">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-navy-600 dark:text-blue-400" />
                Major Works &amp; Sections Covered in This PDF
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {norm.keyChapters.map((chap) => (
                  <div
                    key={chap.title}
                    className="p-4 rounded-xl bg-gray-50 dark:bg-gray-800/60 border border-gray-100 dark:border-gray-800"
                  >
                    <h3 className="font-bold text-sm text-gray-900 dark:text-white mb-1.5">
                      {chap.title}
                    </h3>
                    <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed">
                      {chap.details}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            {/* Practical Engineering Use Cases */}
            <section className="card-base p-6">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-3">
                Engineering Applications &amp; District Rate Pairing
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-5">
                {norm.practicalUseCases.map((useCase) => (
                  <div
                    key={useCase}
                    className="flex items-start gap-2 text-xs sm:text-sm text-gray-700 dark:text-gray-300"
                  >
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                    <span>{useCase}</span>
                  </div>
                ))}
              </div>
              <Link
                href="/district-rate"
                className="inline-flex items-center gap-2 px-4 py-2.5 bg-amber-500 hover:bg-amber-600 text-navy-950 text-xs font-bold rounded-xl transition-colors"
              >
                <Calculator className="w-4 h-4" />
                Download Official 77 District Rates (2083/84)
                <ArrowRight className="w-4 h-4" />
              </Link>
            </section>

            {/* FAQs */}
            <section className="card-base p-6">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
                Frequently Asked Questions ({norm.shortTitle})
              </h2>
              <div className="space-y-3">
                {norm.faqs.map((faq, idx) => (
                  <details
                    key={idx}
                    className="group border border-gray-100 dark:border-gray-800 rounded-xl overflow-hidden bg-white dark:bg-gray-900/60"
                  >
                    <summary className="flex justify-between items-center p-4 cursor-pointer font-medium text-gray-900 dark:text-white hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors list-none">
                      <span className="text-sm font-semibold">{faq.qNp || faq.q}</span>
                      <span className="text-gray-400 group-open:rotate-180 transition-transform ml-4 shrink-0">
                        ▾
                      </span>
                    </summary>
                    <div className="px-4 pb-4 text-gray-600 dark:text-gray-300 text-xs sm:text-sm leading-relaxed border-t border-gray-50 dark:border-gray-800/60 pt-3">
                      {faq.a}
                    </div>
                  </details>
                ))}
              </div>
            </section>
          </div>

          {/* Sidebar */}
          <aside className="space-y-5">
            {/* Prominent Excel Request Box */}
            <NormsExcelBox slug={norm.slug} normsTitle={norm.title} />

            {/* Document Details */}
            <div className="card-base p-5">
              <h3 className="font-bold text-gray-900 dark:text-white mb-4 text-sm uppercase tracking-wide">
                Document Details
              </h3>
              <dl className="space-y-3 text-sm">
                <div className="flex justify-between gap-4">
                  <dt className="text-gray-500">Category</dt>
                  <dd className="font-medium text-gray-900 dark:text-white text-right">
                    {norm.shortTitle}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-gray-500">Fiscal Year</dt>
                  <dd className="font-medium text-gray-900 dark:text-white text-right">
                    {norm.fiscalYear}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-gray-500">File Size</dt>
                  <dd className="font-medium text-gray-900 dark:text-white text-right">
                    {norm.fileSizeLabel}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-gray-500">Format</dt>
                  <dd className="font-medium text-gray-900 dark:text-white text-right">
                    Original PDF (Free)
                  </dd>
                </div>
              </dl>
            </div>

            {/* Other Norms Categories */}
            <div className="card-base p-5">
              <h3 className="font-bold text-gray-900 dark:text-white mb-3 text-sm uppercase tracking-wide">
                Other Norms 2083
              </h3>
              <ul className="space-y-2">
                {otherNorms.map((item) => (
                  <li key={item.slug}>
                    <Link
                      href={`/norms/${item.slug}`}
                      className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-xs font-medium text-gray-700 dark:text-gray-200 bg-gray-50 dark:bg-gray-800/70 hover:bg-navy-50 dark:hover:bg-navy-900/40 transition-colors"
                    >
                      <span className="truncate">{item.shortTitle}</span>
                      <ArrowRight className="w-3.5 h-3.5 shrink-0 opacity-60" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <Link
              href="/norms"
              className="flex items-center gap-2 text-sm text-gray-500 hover:text-navy-600 dark:hover:text-blue-400 transition-colors font-medium"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to all Norms 2083
            </Link>
          </aside>
        </div>
      </div>
    </>
  );
}
