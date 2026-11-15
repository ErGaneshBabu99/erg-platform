import type { Metadata, Viewport } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import { buildMetadata } from "@/lib/seo";
import "./globals.css";
import { Providers } from "./providers";
import { SiteVisitTracker } from "@/components/site-visit-tracker";
import {
  SITE_URL,
  SITE_NAME_FULL,
  DEFAULT_ROBOTS,
  DEFAULT_OG_IMAGE,
} from "@/lib/seo";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-plus-jakarta",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#060d16" },
  ],
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "ER G Platform | District Rate Nepal",
    template: "%s | ER G Platform",
  },
  description:
    "Nepal's most comprehensive district rate database. Download official district rates for all 77 districts as free PDF. Updated for fiscal year 2083/84.",
  keywords: [
    "district rate nepal",
    "district rate pdf nepal",
    "jilla dar rate nepal",
    "जिल्ला दररेट",
    "जिल्ला दर रेट",
    "construction district rate nepal",
    "district rate all 77 districts",
    "district rate 2083-84",
    "engineering hub nepal",
  ],
  authors: [{ name: SITE_NAME_FULL }],
  creator: "Ganesh Chapagain",
  publisher: SITE_NAME_FULL,
  robots: DEFAULT_ROBOTS,
  openGraph: {
    type: "website",
    locale: "en_NP",
    url: SITE_URL,
    siteName: SITE_NAME_FULL,
    title: "ER G Platform | District Rate Nepal",
    description:
      "Download official district rates for all 77 districts of Nepal. Free PDF downloads, searchable database, updated 2083/84.",
    ...(DEFAULT_OG_IMAGE
      ? {
          images: [
            {
              url: DEFAULT_OG_IMAGE,
              width: 1200,
              height: 630,
              alt: SITE_NAME_FULL,
            },
          ],
        }
      : {}),
  },
  twitter: {
    card: "summary_large_image",
    title: "ER G Platform | District Rate Nepal",
    description:
      "Nepal's district rate database. Free PDF downloads for all 77 districts. Updated 2083/84.",
    ...(DEFAULT_OG_IMAGE ? { images: [DEFAULT_OG_IMAGE] } : {}),
  },
  alternates: {
    canonical: `${SITE_URL}/`,
  },
  icons: {
  icon: "/favicon.ico",
  apple: "/apple-touch-icon.png",
},
  manifest: "/site.webmanifest",
  verification: {
    google: "h5Ude_32eo2PBAoLrl5UfPDn0xqMOJyAm-FSaY4HUI8",
  },
};

// ---------------------------------------------------------------------------
// Organisation JSON-LD
// Optional fields are omitted when their env var is undefined or empty.
// ---------------------------------------------------------------------------
function buildOrganisationSchema() {
  const phone = process.env.NEXT_PUBLIC_PHONE_NUMBER;

  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: SITE_NAME_FULL,
    url: SITE_URL,
    logo: `${SITE_URL}/logo.png`,
    sameAs: [
      "https://www.facebook.com/Ganesh9817",
      "https://np.linkedin.com/in/ganesh-chapagain-a16906244",
      "https://www.youtube.com/@ganesh.com1",
      "https://theganeshpost.blogspot.com",
    ],
    address: {
      "@type": "PostalAddress",
      addressCountry: "NP",
      addressLocality: "Kathmandu",
    },
    ...(phone ? {
      contactPoint: {
        "@type": "ContactPoint",
        telephone: phone,
        contactType: "customer service",
        areaServed: "NP",
        availableLanguage: ["Nepali", "English"],
      },
    } : {}),
  };
}

// ---------------------------------------------------------------------------
// WebSite JSON-LD with Sitelinks SearchBox
// Enables search box directly in Google SERP results for ER G Platform
// ---------------------------------------------------------------------------
function buildWebSiteSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "ER G – Engineering Hub Nepal",
    alternateName: ["ER G Platform", "erganesh", "Er G"],
    url: SITE_URL,
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${SITE_URL}/district-rate?q={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  };
}

// ---------------------------------------------------------------------------
// Founder / Person JSON-LD (E-E-A-T Google Knowledge Graph)
// ---------------------------------------------------------------------------
function buildFounderSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    name: "Ganesh Chapagain",
    jobTitle: "Registered Civil Engineer",
    url: `${SITE_URL}/about`,
    image: `${SITE_URL}/images/founder/ganesh-1.jpg`,
    sameAs: [
      "https://www.facebook.com/Ganesh9817",
      "https://np.linkedin.com/in/ganesh-chapagain-a16906244",
      "https://www.youtube.com/@ganesh.com1",
      "https://theganeshpost.blogspot.com",
    ],
    worksFor: {
      "@type": "Organization",
      name: SITE_NAME_FULL,
    },
    knowsAbout: [
      "Civil Engineering",
      "District Rates Nepal",
      "Cost Estimation & BOQ Preparation",
      "Rate Analysis DUDBC & DoR Norms",
      "Infrastructure Engineering",
    ],
  };
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${plusJakartaSans.variable}`}
      suppressHydrationWarning
    >
      <head>
        <link
          rel="alternate"
          type="application/rss+xml"
          title="The Ganesh Post | Civil Engineering Blog Nepal"
          href="https://theganeshpost.blogspot.com/feeds/posts/default?alt=rss"
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(buildOrganisationSchema()),
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(buildWebSiteSchema()),
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(buildFounderSchema()),
          }}
        />
      </head>
      <body className="font-sans antialiased">
        <SiteVisitTracker />
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}