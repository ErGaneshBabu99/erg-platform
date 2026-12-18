import type { Metadata } from "next";
import { buildMetadata, SITE_URL } from "@/lib/seo";
import { ContactSection } from "@/components/home/contact-section";
import { Breadcrumb } from "@/components/ui/breadcrumb";

export const metadata: Metadata = buildMetadata({
  title: "Contact Er G Nepal – Excel District Rates, Norms & Consultancy",
  description:
    "Contact Er. Ganesh Chapagain (Er G Nepal) for District Rates and Rate Analysis Norms 2083 in Excel (.xlsx) or Word format, or civil engineering consultancy.",
  keywords: [
    "contact er g nepal",
    "district rate excel format nepal",
    "rate analysis norms excel nepal",
    "civil engineering consultancy nepal",
    "er ganesh chapagain contact",
  ],
  path: "/contact",
});

const breadcrumbs = [
  { label: "Home", href: "/" },
  { label: "Contact" },
];

export default function ContactPage() {
  const contactSchema = {
    "@context": "https://schema.org",
    "@type": "ContactPage",
    name: "Contact Er G – Engineering Hub Nepal",
    url: `${SITE_URL}/contact`,
    mainEntity: {
      "@type": "Organization",
      name: "ER G – Engineering Hub Nepal",
      telephone: "+977-9847805353",
      email: "contact@erganesh.com.np",
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(contactSchema) }}
      />
      <div className="bg-gradient-to-br from-navy-950 to-navy-700 py-12 px-4">
        <div className="container-erg">
          <Breadcrumb items={breadcrumbs} className="mb-4 text-navy-300" />
          <h1 className="text-3xl md:text-4xl font-display font-bold text-white mb-3">
            Contact Us
          </h1>
          <p className="text-navy-200 text-lg max-w-xl">
            Reach out for district rates in Word/Excel format, engineering consultancy, or any other inquiry.
          </p>
        </div>
      </div>
      <ContactSection />
    </>
  );
}
