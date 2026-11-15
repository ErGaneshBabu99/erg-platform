import React from "react";
import {
  Layers,
  HardHat,
  Truck,
  Wrench,
  FileSpreadsheet,
  Calculator,
  Scale,
  Landmark,
  CheckCircle2,
  FileText,
  ShieldAlert,
} from "lucide-react";

interface DistrictRateBreakdownProps {
  districtName: string;
  nameNp?: string | null;
  fiscalYear: string;
  provinceName: string;
}

export function DistrictRateBreakdown({
  districtName,
  nameNp,
  fiscalYear,
  provinceName,
}: DistrictRateBreakdownProps) {
  const displayNameNp = nameNp ? nameNp : districtName;

  const rateCategories = [
    {
      icon: Layers,
      titleNp: "१. निर्माण सामग्री दररेट (Materials)",
      titleEn: "Construction Materials",
      badge: "मुख्य सामग्री",
      items: [
        "सिमेन्ट (Cement): ओपीसी (OPC) तथा पीपीसी (PPC) सिमेन्ट प्रति ५० केजी बोरा दर",
        "टिएमटी डन्डी/रड (Rebar / Steel): Fe 500 तथा Fe 500D ग्रेड डन्डी प्रतिकेजी वा मेट्रिक टन दर",
        "बालुवा तथा गिट्टी (Aggregates & Sand): नदीजन्य धोएको बालुवा, १० मिमी, २० मिमी, ४० मिमी गिट्टी",
        "इँटा तथा ढुङ्गा (Bricks & Stones): पहिलो श्रेणीको चिम्नी इँटा, मेसनरी तथा सोइलिङ ढुङ्गा",
        "काठ तथा बोर्ड (Timber & Plywood): साल, सिसौ, टिक काठ प्रति क्युविक फिट (cft) तथा वाटरप्रुफ प्लाइउड",
        "रङरोगन तथा पाइप (Paints & Plumbing): डिस्टेम्पर, इमल्सन, इनामेल, जीआई (GI), सीपीभीसी (CPVC), एचडीपीई (HDPE) पाइप",
      ],
    },
    {
      icon: HardHat,
      titleNp: "२. कामदार तथा श्रमिक ज्याला (Labor Wages)",
      titleEn: "Manpower & Labor Wages",
      badge: "दैनिक ज्याला",
      items: [
        "दक्ष कामदार (Skilled Labor): मुख्य डकर्मी (Mason), सिकर्मी (Carpenter), बारबेन्डर (Bar-bender), प्लम्बर, इलेक्ट्रिसियन",
        "अर्धदक्ष कामदार (Semi-skilled): सहायक डकर्मी, काठ तथा रङरोगन सहायक",
        "अदक्ष कामदार / ज्यामी (Unskilled Labor): साधारण निर्माण श्रमिक, लोड/अनलोड ज्यामी, महिला तथा पुरुष समान दैनिक ज्याला",
        "८ घण्टाको कार्य अवधि: नेपाल सरकारको श्रम नियमावली अनुसार प्रतिदिन ८ घण्टाको दररेट निर्धारण",
      ],
    },
    {
      icon: Wrench,
      titleNp: "३. मेसिनरी तथा उपकरण भाडा (Machinery)",
      titleEn: "Equipment & Machinery Hire",
      badge: "प्रति घण्टा दर",
      items: [
        "भारी उपकरण (Heavy Equipment): चेन एक्साभेटर (Excavator), ब्याकहो लोडर (JCB), ट्रिपर (Tipper/Dumper)",
        "सडक तथा पूर्वाधार उपकरण: भाइब्रेटर रोलर (Vibratory Roller), बिटुमिन ब्वाइलर, ग्रेडर",
        "कङ्क्रिट निर्माण उपकरण: कङ्क्रिट मिक्सर मेसिन (Concrete Mixer), निडल भाइब्रेटर, लिफ्ट उपकरण",
        "अन्य सहायक यन्त्र: पानी पम्प, हावा कम्प्रेसर, जेनेरेटर (ईन्धन तथा अपरेटर सहित/रहित दर)",
      ],
    },
    {
      icon: Truck,
      titleNp: "४. ढुवानी तथा भाडा दररेट (Transportation)",
      titleEn: "Haulage & Transportation Rates",
      badge: "प्रति टन/किमी",
      items: [
        "पक्की तथा कालोपत्रे सडक ढुवानी (Blacktopped Road): मुख्य आपूर्ति केन्द्र/बजारदेखि कार्यस्थलसम्म प्रतिकिमी ढुवानी दर",
        "कच्ची तथा ग्राभेल सडक ढुवानी (Gravel / Earthen Road): ग्रामीण सडक खण्डमा लाग्ने अतिरिक्त ढुवानी प्रतिशत",
        "पहाडी तथा कठिन भौगोलिक ढुवानी: भरिया, खच्चड वा ट्र्याक्टर ढुवानी दर (पहाडी/हिमाली क्षेत्रको हकमा)",
        "लोडिङ तथा अनलोडिङ दररेट: सिमेन्ट, रड, बालुवा-गिट्टी अनलोड तथा स्ट्याकिङ खर्च",
      ],
    },
  ];

  const useCases = [
    {
      icon: FileSpreadsheet,
      title: "BOQ तयारी (Bill of Quantities)",
      desc: "कुनै पनि भवन, सडक, पुल वा पूर्वाधार आयोजनाको विस्तृत परिमाण तथा लागत अनुमान (Detail Estimate) तयार गर्न यही आधिकारिक दररेट अनिवार्य हुन्छ।",
    },
    {
      icon: Calculator,
      title: "दर विश्लेषण (Rate Analysis)",
      desc: "शहरी विकास तथा भवन निर्माण विभाग (DUDBC) तथा सडक विभाग (DoR) को Norms मा जिल्ला दररेट समावेश गरी प्रति इकाई आइटम दर निर्धारण गरिन्छ।",
    },
    {
      icon: Landmark,
      title: "सरकारी टेन्डर तथा बोलपत्र (e-GP)",
      desc: "सार्वजनिक खरिद अनुगमन कार्यालय (PPMO / e-GP) मार्फत प्रकाशित हुने बोलपत्र तथा ठेक्कामा प्रतिस्पर्धा गर्दा आधिकारिक दररेट आधार मानिन्छ।",
    },
    {
      icon: Scale,
      title: "सम्पत्ति तथा धितो मुल्यांकन (Valuation)",
      desc: "नेपालका वाणिज्य बैंक तथा वित्तीय संस्थाहरूमा धितो मुल्यांकन (Bank Valuation) गर्दा भवन तथा संरचनाको हालको निर्माण लागत निकाल्न प्रयोग हुन्छ।",
    },
  ];

  return (
    <section className="space-y-6" aria-labelledby="district-breakdown-heading">
      {/* Overview Card */}
      <div className="card-base p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5 pb-4 border-b border-gray-100 dark:border-gray-800">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-accent uppercase tracking-wider mb-1">
              <CheckCircle2 className="w-3.5 h-3.5 text-green-500" />
              <span>आधिकारिक सरकारी दररेट विवरण</span>
            </div>
            <h2 id="district-breakdown-heading" className="text-xl sm:text-2xl font-bold font-display text-gray-900 dark:text-white">
              {displayNameNp} जिल्ला दररेट {fiscalYear} का मुख्य शीर्षकहरू
            </h2>
          </div>
          <span className="text-xs font-semibold px-3 py-1 rounded-full bg-navy-50 dark:bg-navy-900/40 text-navy-700 dark:text-blue-300 border border-navy-100 dark:border-navy-800 self-start sm:self-auto">
            {provinceName}
          </span>
        </div>

        <p className="text-gray-600 dark:text-gray-300 text-sm leading-relaxed mb-6">
          जिल्ला प्रशासन कार्यालय {displayNameNp} तथा जिल्ला दररेट निर्धारण समितिद्वारा स्वीकृत यस <strong>आर्थिक वर्ष {fiscalYear}</strong> को आधिकारिक दररेट पुस्तिकामा सिभिल इन्जिनियरिङ, सार्वजनिक निर्माण, तथा लागत अनुमानमा प्रयोग हुने सम्पूर्ण निर्माण सामग्री, जनशक्ति ज्याला, मेसिनरी भाडा र ढुवानीका दरहरू समावेश गरिएका छन्:
        </p>

        {/* 4 Category Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {rateCategories.map((cat, idx) => {
            const Icon = cat.icon;
            return (
              <div
                key={idx}
                className="flex flex-col p-4 rounded-xl border border-gray-100 dark:border-gray-800 bg-gray-50/50 dark:bg-navy-900/20 hover:border-navy-200 dark:hover:border-navy-700 transition-colors"
              >
                <div className="flex items-center justify-between gap-2 mb-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-navy-100/70 dark:bg-navy-800/60 text-navy-700 dark:text-blue-300 flex items-center justify-center flex-shrink-0">
                      <Icon className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-gray-900 dark:text-white leading-tight">
                        {cat.titleNp}
                      </h3>
                      <p className="text-[11px] text-gray-400 font-medium">
                        {cat.titleEn}
                      </p>
                    </div>
                  </div>
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20 whitespace-nowrap">
                    {cat.badge}
                  </span>
                </div>
                <ul className="space-y-1.5 text-xs text-gray-600 dark:text-gray-300 flex-1">
                  {cat.items.map((item, i) => (
                    <li key={i} className="flex items-start gap-1.5 leading-snug">
                      <span className="text-accent mt-0.5 font-bold">•</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </div>

      {/* Engineering Use Cases */}
      <div className="card-base p-6">
        <h3 className="text-lg font-bold font-display text-gray-900 dark:text-white mb-2">
          यो दररेट कहाँ र कसरी प्रयोग गरिन्छ? (Engineering Applications)
        </h3>
        <p className="text-xs text-gray-500 dark:text-gray-400 mb-5">
          {displayNameNp} ({districtName}) जिल्लामा सञ्चालन हुने सम्पूर्ण साना तथा ठूला आयोजनाहरूमा यो दररेट कानुनी रूपमा अनिवार्य मानिन्छ:
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {useCases.map((uc, i) => {
            const Icon = uc.icon;
            return (
              <div
                key={i}
                className="flex gap-3 p-3.5 rounded-xl border border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900/60"
              >
                <div className="w-8 h-8 rounded-lg bg-accent/10 text-accent flex items-center justify-center flex-shrink-0 mt-0.5">
                  <Icon className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-gray-900 dark:text-white mb-1">
                    {uc.title}
                  </h4>
                  <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed">
                    {uc.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Legal & Rate Fixation Basis */}
      <div className="card-base p-5 border-l-4 border-l-accent">
        <div className="flex items-start gap-3">
          <FileText className="w-5 h-5 text-accent flex-shrink-0 mt-0.5" />
          <div className="text-xs text-gray-600 dark:text-gray-300 leading-relaxed">
            <span className="font-bold text-gray-900 dark:text-white block mb-0.5">
              दररेट निर्धारण प्रक्रिया तथा कानुनी आधार:
            </span>
            सार्वजनिक खरिद नियमावली २०६४ को नियम १४८ अनुसार प्रत्येक जिल्लामा प्रमुख जिल्ला अधिकारी (CDO) को अध्यक्षतामा गठन हुने <strong>जिल्ला दररेट निर्धारण समिति</strong>ले स्थानीय बजार भाउ, ढुवानी खर्च र सरकारी निर्देशिका अध्ययन गरी प्रत्येक आर्थिक वर्षको लागि यो दररेट पारित गर्दछ। यस प्लेटफर्ममा राखिएको PDF सोही आधिकारिक स्वीकृत दस्तावेज हो।
          </div>
        </div>
      </div>
    </section>
  );
}
