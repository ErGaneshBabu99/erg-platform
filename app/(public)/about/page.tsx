// Existing imports mathi yei add gara
import { buildPersonSchema, buildWebPageSchema } from "@/lib/schema";
import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { FounderTimeline } from "@/components/home/founder-timeline";
import { Target, Users, Award } from "lucide-react";

export const metadata: Metadata = buildMetadata({
  title: "Who is Er G? | Er. Ganesh Chapagain, Civil Engineer | Er G Platform",
  description:
    "Who is Er G? Er G is Er. Ganesh Chapagain, a Registered Civil Engineer in Nepal and founder of ER G – Engineering Hub Nepal, providing all 77 district rates, land & material calculators, and engineering consultancy.",
  path: "/about",
  keywords: [
    "who is er g",
    "Er G",
    "Er G Nepal",
    "who is ganesh",
    "Ganesh Chapagain",
    "Er Ganesh Chapagain",
    "Er Ganesh",
    "Engineer Ganesh Nepal",
    "Ganesh Chapagain engineer",
    "Ganesh Chapagain Kathmandu",
    "Ganesh Chapagain Panchthar",
    "Ganesh Chapagain Khwopa Engineering College",
    "Nepali Engineer Ganesh Chapagain",
    "civil engineer Nepal Ganesh",
    "Er G Platform founder",
  ],
  ogImage: "/ganesh.jpg",
});

const breadcrumbs = [
  { label: "Home", href: "/" },
  { label: "About" },
];

const values = [
  {
    icon: Target,
    title: "Accuracy",
    description: "All district rates are sourced directly from official Government of Nepal publications.",
  },
  {
    icon: Users,
    title: "Accessibility",
    description: "Free access for every engineer, contractor, and construction professional in Nepal.",
  },
  {
    icon: Award,
    title: "Quality",
    description: "Professional-grade resources built to the highest standards of engineering practice.",
  },
];

const roadmap = [
  { label: "District Rate Database", status: "live" },
  { label: "Engineering Blog", status: "live" },
  { label: "Building Design Tools", status: "soon" },
  { label: "Valuation Calculator", status: "soon" },
  { label: "Online Courses", status: "soon" },
  { label: "AI Assistant", status: "soon" },
];

export default function AboutPage() { 
  const personSchema = buildPersonSchema();
  const pageSchema = buildWebPageSchema({
    title: "Who is Er G? | About Er. Ganesh Chapagain",
    description: "Er G (Er. Ganesh Chapagain) is a Registered Civil Engineer and founder of ER G – Engineering Hub Nepal.",
    path: "/about",
  });
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: [
      {
        "@type": "Question",
        name: "Who is Er G?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Er G is Er. Ganesh Chapagain, a Registered Civil Engineer in Nepal, an alumnus of Khwopa Engineering College, and the founder of ER G Engineering Hub Nepal (erganesh.com.np). He builds digital civil engineering tools, maintains Nepal's 77-district rate database, and provides estimation, BOQ, and field survey expertise.",
        },
      },
      {
        "@type": "Question",
        name: "What does ER G Platform provide?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "ER G Platform provides free official district rate PDFs for all 77 districts of Nepal, a Nepal Land Area & Valuation Converter (Ropani/Aana/Bigha/Kattha), a Construction Material & Steel (BBS) Calculator, GPS-verified trail maps, and civil engineering consultancy.",
        },
      },
    ],
  };
  return ( 
    <>
    <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(personSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(pageSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <div className="bg-navy-950 py-12 px-4 border-b border-white/5">
        <div className="container-erg">
          <Breadcrumb items={breadcrumbs} className="mb-4 text-navy-400" />
          <h1 className="text-3xl md:text-4xl font-display font-bold text-white mb-2">
            About Er G
          </h1>
          <p className="text-navy-300 text-base max-w-xl">
            Nepal&apos;s trusted civil engineering resource, calculators, and consultancy platform.
          </p>
        </div>
      </div>

      <div className="container-erg py-14">
        <div className="max-w-3xl mb-12 p-6 rounded-2xl bg-navy-50/70 dark:bg-navy-900/30 border border-navy-100 dark:border-navy-800/80">
          <p className="text-xs font-bold uppercase tracking-widest text-navy-600 dark:text-accent mb-2">
            Founder Profile
          </p>
          <h2 className="text-xl md:text-2xl font-display font-bold text-gray-900 dark:text-white mb-3">
            Who is Er G (Er. Ganesh Chapagain)?
          </h2>
          <p className="text-gray-700 dark:text-gray-300 leading-relaxed text-[15px] mb-3">
            <strong>Er G</strong> is <strong>Er. Ganesh Chapagain</strong>, a Registered Civil Engineer in Nepal, a proud alumnus of <strong>Khwopa Engineering College</strong>, and the founder of <strong>ER G | Engineering Hub Nepal</strong>. Originally from Panchthar and practicing in Kathmandu, he combines real-world civil engineering experience in estimation, BOQ preparation, structural practice, and field GPS surveying with modern software engineering.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed text-[15px]">
            Built from hands-on site necessity, ER G Platform serves thousands of engineers, contractors, and students across Nepal with verified district rates for all 77 districts, accurate Ropani/Bigha land converters, concrete &amp; BBS material calculators, and field-verified trekking &amp; route maps.
          </p>
        </div>

        <div className="max-w-2xl mb-16">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Our Mission</h2>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed mb-4 text-[15px]">
            Er G was built with one goal: to make engineering data accessible to every professional
            across Nepal: free, fast, and reliable. We believe engineers should never struggle to
            find official district rates or construction cost data.
          </p>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed text-[15px] mb-4">
            We publish district rate references for all 77 districts, updated every fiscal year. Coming
            soon: building design tools, valuation calculators, engineering notes, vacancies, and more.
          </p>
          <div className="p-4 rounded-xl bg-amber-50/70 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/50 text-xs sm:text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
            <strong>Disclaimer:</strong> ER G Platform (erganesh.com.np) is an independent civil engineering and educational resource website created by Er. Ganesh Chapagain. It is <strong>not an official government site</strong> and is not affiliated with the Government of Nepal. Official district rate and norms publications belong to their respective government authorities.
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mt-10">
            {values.map((v) => (
              <div key={v.title} className="card-base p-5">
                <div className="w-10 h-10 bg-navy-50 dark:bg-navy-900/40 rounded-xl flex items-center justify-center mb-3">
                  <v.icon className="w-5 h-5 text-navy-600 dark:text-blue-400" />
                </div>
                <h3 className="font-semibold text-gray-900 dark:text-white text-sm mb-1.5">{v.title}</h3>
                <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">{v.description}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Timeline, certifications, experience metrics */}
        <div className="max-w-4xl mb-16">
          <FounderTimeline />
        </div>

        <div className="max-w-2xl border-t border-gray-100 dark:border-gray-800 pt-10">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-5">Platform Roadmap</h2>
          <div className="space-y-0">
            {roadmap.map((item) => (
              <div key={item.label} className="flex items-center justify-between py-3 border-b border-gray-100 dark:border-gray-800 last:border-0">
                <span className="text-sm text-gray-700 dark:text-gray-300">{item.label}</span>
                <span className={
                  item.status === "live"
                    ? "text-xs font-semibold text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-900/20 px-2.5 py-1 rounded-full"
                    : "text-xs font-medium text-gray-400 bg-gray-100 dark:bg-gray-800 px-2.5 py-1 rounded-full"
                }>
                  {item.status === "live" ? "Live" : "Coming Soon"}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
