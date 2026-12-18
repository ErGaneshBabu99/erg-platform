/**
 * lib/norms-data.ts
 * Central registry for Official Nepal Rate Analysis Norms 2083.
 * Maps each SEO-friendly slug to its original PDF in /Norms (local) or GitHub Releases (production),
 * rich engineering content (Devanagari + English), FAQs, and structured metadata.
 */

export interface NormsCategory {
  slug: string;
  shortTitle: string;
  title: string;
  titleNp: string;
  department: string;
  departmentNp: string;
  fiscalYear: string;
  localFileName: string;
  releaseAssetName: string;
  fileSizeLabel: string;
  fileSizeBytes: number;
  seoTitle: string;
  seoDescription: string;
  keywords: string[];
  heroSummary: string;
  heroSummaryNp: string;
  overview: string[];
  keyChapters: { title: string; details: string }[];
  practicalUseCases: string[];
  faqs: { q: string; qNp: string; a: string }[];
  accentColor: string;
  badgeText: string;
}

export const NORMS_CDN_BASE_URL =
  process.env.NEXT_PUBLIC_NORMS_CDN_BASE_URL ||
  "https://github.com/ErGaneshBabu99/erg-platform/releases/download/norms-2083";

export const NORMS_CATEGORIES: NormsCategory[] = [
  {
    slug: "road-and-bridge-2083",
    shortTitle: "Road & Bridge Norms",
    title: "Norms for Rate Analysis – Road and Bridge 2083",
    titleNp: "सडक तथा पुल दर विश्लेषण नर्म्स २०८३",
    department: "Department of Roads (DoR) / Ministry of Physical Infrastructure & Transport",
    departmentNp: "सडक विभाग (DoR), नेपाल सरकार",
    fiscalYear: "2083/84",
    localFileName: "Norms for Rate Analysis- Road and Bridge, 2083.pdf",
    releaseAssetName: "Norms.for.Rate.Analysis-.Road.and.Bridge.2083.pdf",
    fileSizeLabel: "148.89 MB",
    fileSizeBytes: 156122481,
    seoTitle: "New Road and Bridge Norms 2083 Nepal PDF Download | DoR Rate Analysis",
    seoDescription:
      "Download the latest Norms for Rate Analysis – Road and Bridge 2083 Nepal PDF for free. Official DoR norms for highway earthwork, sub-base, WMM, bitumen, gabion, culvert, and bridge BOQ preparation.",
    keywords: [
      "new norms for road and bridge 2083",
      "road and bridge norms 2083 nepal pdf",
      "latest dor norms nepal",
      "updated road rate analysis norms nepal",
      "norms for rate analysis road and bridge",
      "dor norms nepal pdf free download",
      "सडक तथा पुल दर विश्लेषण नर्म्स",
      "nepal highway boq norms",
    ],
    heroSummary:
      "Official Department of Roads (DoR) rate analysis norms covering road earthwork, sub-base, WMM, DBST/asphalt premix, bio-engineering, retaining walls, culverts, and RCC bridge works.",
    heroSummaryNp:
      "नेपाल सरकार सडक विभाग अन्तर्गत राजमार्ग, ग्रामीण सडक, कल्भर्ट, ग्याबियन वाल, पिच (ब्ल्याक टप) तथा पुल निर्माणको लागत अनुमान र दर विश्लेषण तयार गर्ने आधिकारिक नर्म्स।",
    overview: [
      "In Nepal, preparing an accurate Bill of Quantities (BOQ) and Engineer's Estimate for any municipal, provincial, or federal road and bridge project requires strict compliance with the Department of Roads (DoR) Standard Specifications and the latest Road & Bridge Rate Analysis Norms 2083.",
      "These norms define exact labour man-days (Skilled, Semi-skilled, and Unskilled/Jyami), construction material quantities (bitumen, crushed aggregates, cement, Fe 500 TMT steel, gabion wire), and heavy machinery hours (excavator, motor grader, vibratory roller, bitumen distributor, hot mix plant) required per unit of work.",
      "Combine these norms with your active 77 District Rates (जिल्ला दररेट) on ER G Platform to calculate realistic, e-GP tender-compliant unit rates for excavation, sub-base, base course, bituminous surfacing, and bridge substructures.",
    ],
    keyChapters: [
      {
        title: "Earthwork, Sub-grade & Embankment",
        details: "Roadway excavation in ordinary soil, hard rock (with/without blasting), box cutting, compaction by 8–10T vibratory roller, and haulage.",
      },
      {
        title: "Granular Sub-base (GSB) & Base Course (WMM / CBM)",
        details: "Material proportions, water sprinkling, spreading, and mechanical compaction norms per m³ for road pavement layers.",
      },
      {
        title: "Bituminous Surfacing, Prime/Tack Coat & Asphalt",
        details: "Bitumen grade calculations, chip sealing (SDST/DBST), premix carpeting, and dense bituminous macadam (DBM) norms.",
      },
      {
        title: "Bridges, Culverts, Gabion & Bio-Engineering",
        details: "RCC abutments, piers, deck slabs, pile foundations, hume pipe culverts, gabion boxes, and roadside slope bio-engineering.",
      },
    ],
    practicalUseCases: [
      "PPMO e-GP Road & Bridge Tender Rate Analysis",
      "Rural Municipality & Provincial Highway BOQ Preparation",
      "Contractor Bid Pricing & Machinery Output Verification",
      "Variation & Running Bill Quantity Justification",
    ],
    faqs: [
      {
        q: "Where can I download the new Road and Bridge Norms 2083 PDF?",
        qNp: "सडक तथा पुल दर विश्लेषण नर्म्स २०८३ PDF कहाँबाट डाउनलोड गर्ने?",
        a: "You can download the complete original Road and Bridge Norms 2083 PDF directly from this page for free with no registration required.",
      },
      {
        q: "Can I get Road and Bridge Norms 2083 in Excel (.xlsx) format?",
        qNp: "के सडक तथा पुल नर्म्स २०८३ एक्सेल (Excel) फर्म्याटमा पाइन्छ?",
        a: "Yes! Click the 'Request Excel Format' WhatsApp or Email button on this page to request ready-to-use Excel rate analysis templates linked with District Rates.",
      },
      {
        q: "How do I calculate final unit rates using these norms?",
        qNp: "यो नर्म्स प्रयोग गरेर अन्तिम दररेट कसरी निकाल्ने?",
        a: "Multiply the labour, material, and machinery quantities in the Road & Bridge norms by your project's District Rate (जिल्ला दररेट), then add 15% contractor overhead/profit and 13% VAT as applicable.",
      },
    ],
    accentColor: "blue",
    badgeText: "DoR Official Norms",
  },
  {
    slug: "building-2083",
    shortTitle: "Building Norms",
    title: "Norms for Rate Analysis – Building 2083",
    titleNp: "भवन निर्माण दर विश्लेषण नर्म्स २०८३",
    department: "Department of Urban Development and Building Construction (DUDBC)",
    departmentNp: "सहरी विकास तथा भवन निर्माण विभाग (DUDBC)",
    fiscalYear: "2083/84",
    localFileName: "Norms for Rate Analysis- Building, 2083.pdf",
    releaseAssetName: "Norms.for.Rate.Analysis-.Building.2083.pdf",
    fileSizeLabel: "158.10 MB",
    fileSizeBytes: 165780000,
    seoTitle: "New Building Norms 2083 Nepal PDF Download | DUDBC Rate Analysis",
    seoDescription:
      "Download the latest Norms for Rate Analysis – Building 2083 Nepal PDF for free. Official DUDBC norms for PCC, RCC, brickwork, plastering, flooring, timber, rebar, and finishing works.",
    keywords: [
      "new building norms 2083 nepal",
      "dudbc rate analysis norms 2083 pdf",
      "building norms for rate analysis nepal",
      "latest building norms nepal",
      "dudbc norms pdf free download",
      "भवन निर्माण दर विश्लेषण नर्म्स",
      "nepal building boq norms",
      "rcc brickwork plastering norms nepal",
    ],
    heroSummary:
      "Official DUDBC Building Rate Analysis Norms 2083 for residential, commercial, hospital, school, and government building estimates across all 77 districts of Nepal.",
    heroSummaryNp:
      "सहरी विकास तथा भवन निर्माण विभाग (DUDBC) द्वारा जारी भवन निर्माण, ढलान (RCC), इँटा गारो, प्लास्टर, टायल/मार्बल, काठ/झ्यालढोका, रङ्गरोगन र सेनिटरी कामको आधिकारिक नर्म्स।",
    overview: [
      "Whether you are estimating a private residential house in Kathmandu or bidding on a multi-storey government hospital or school building through e-GP, DUDBC's Building Rate Analysis Norms 2083 is the primary reference standard across Nepal.",
      "It provides exact coefficients for dry mortar and concrete volume (such as the 1.54 dry factor for concrete and 1.25–1.30 for cement mortar), brick counts per cubic meter (530–560 bricks depending on chimney vs machine-made), reinforcement steel cutting/bending/binding (including 5% wastage and binding wire), and finishing items.",
      "By pairing these DUDBC norms with local District Rates, civil engineers, valuators, and contractors eliminate guesswork in material procurement and labour budgeting.",
    ],
    keyChapters: [
      {
        title: "Foundation Excavation, PCC & RCC Works",
        details: "M10, M15, M20, and M25 concrete mixes, formwork/shuttering (with reuse factor), and Fe 500/500D TMT rebar fabrication norms.",
      },
      {
        title: "Brick Masonry, Stone Masonry & Partition Walls",
        details: "1:3, 1:4, and 1:6 cement-sand mortar ratios, 230mm/115mm brick walls, AAC blockwork, and stone masonry coefficients.",
      },
      {
        title: "Plastering, Flooring, Tile & Painting",
        details: "12.5mm and 20mm plastering, punning, porcelain/ceramic tiling, granite/marble flooring, waterproofing, and emulsion/enamel painting.",
      },
      {
        title: "Doors, Windows, Roofing & Building Services",
        details: "Sal wood frames, aluminium/uPVC glazing, CGI/truss roofing, plumbing, and internal electrical wiring norms.",
      },
    ],
    practicalUseCases: [
      "Municipal Building Permit & Bank Valuation Cost Estimates",
      "DUDBC / Government Building Tender BOQ & Rate Analysis",
      "Private House Construction Material & Labour Estimation",
      "Contractor Sub-contracting & Rate Verification",
    ],
    faqs: [
      {
        q: "Does this Building Norms 2083 PDF cover RCC, brickwork, and plastering?",
        qNp: "के यस भवन नर्म्स २०८३ मा ढलान, इँटा गारो र प्लास्टरको हिसाब समावेश छ?",
        a: "Yes, it covers the complete building construction lifecycle from site clearance and earthwork to RCC, masonry, formwork, plastering, flooring, roofing, and painting.",
      },
      {
        q: "Can I request DUDBC Building Norms 2083 in Excel (.xlsx)?",
        qNp: "के भवन नर्म्स २०८३ एक्सेल (Excel) मा उपलब्ध छ?",
        a: "Yes, use the WhatsApp or Email Excel request buttons on this page to request editable Excel (.xlsx) rate analysis sheets tailored to your district.",
      },
    ],
    accentColor: "amber",
    badgeText: "DUDBC Official Norms",
  },
  {
    slug: "irrigation-2083",
    shortTitle: "Irrigation Norms",
    title: "Norms for Rate Analysis – Irrigation 2083",
    titleNp: "सिँचाइ दर विश्लेषण नर्म्स २०८३",
    department: "Department of Water Resources and Irrigation (DWRI / DoI)",
    departmentNp: "जलस्रोत तथा सिँचाइ विभाग, नेपाल सरकार",
    fiscalYear: "2083/84",
    localFileName: "Norms for Rate Analysis- Irrigation, 2083.pdf",
    releaseAssetName: "Norms.for.Rate.Analysis-.Irrigation.2083.pdf",
    fileSizeLabel: "37.02 MB",
    fileSizeBytes: 38820000,
    seoTitle: "Latest Irrigation Rate Analysis Norms 2083 Nepal PDF Download",
    seoDescription:
      "Download Norms for Rate Analysis – Irrigation 2083 Nepal PDF for free. Official Department of Irrigation norms for canal lining, gabion river training, headworks, bio-engineering, and tubewell drilling.",
    keywords: [
      "irrigation norms 2083 nepal pdf",
      "latest irrigation rate analysis norms",
      "department of irrigation norms nepal",
      "canal lining gabion norms nepal",
      "सिँचाइ दर विश्लेषण नर्म्स",
      "river training norms nepal",
      "tubewell drilling norms nepal",
    ],
    heroSummary:
      "Official Irrigation Rate Analysis Norms covering canal excavation, PCC/brick/slate canal lining, river training gabion crates, launching aprons, bio-engineering, and tubewell drilling.",
    heroSummaryNp:
      "नहर निर्माण, क्यानल लाइनिङ, नदी नियन्त्रण तथा ग्याबियन जाली, इन्टेक, स्लुइस गेट, बायो-इन्जिनियरिङ र ट्युबवेल बोरिङको लागत अनुमान तयार गर्ने आधिकारिक सिँचाइ नर्म्स।",
    overview: [
      "Irrigation and river training projects in Nepal involve specialized hydraulic and geotechnical activities that standard building norms do not cover. The Irrigation Rate Analysis Norms provide exact labour, material, and machinery norms for canal networks, headworks, and flood protection.",
      "It includes detailed breakdowns for canal bank compaction, filter layers underneath canal lining, boulder pitching, hexagonal GI wire gabion box weaving (9/10/11 SWG mesh & selvedge wire weights), nylon rope crates, bamboo piling, and deep/shallow tubewell drilling and pump testing.",
      "Engineers working with Water Resources and Irrigation Development Divisions (WRIDD), municipalities, or agricultural infrastructure projects rely on this document for accurate estimation.",
    ],
    keyChapters: [
      {
        title: "Canal Excavation, Bank Forming & Landslide Prevention",
        details: "Canal cutting, 22cm layered embankment compaction, sand/gravel filter beds, and slope protection works.",
      },
      {
        title: "Canal Lining (Concrete, Brick, Slate & Plastic Sheet)",
        details: "1:2:4 and 1:3:6 concrete canal lining, burnt tile/slate lining, bitumen joint filling, and HDPE sheet lining.",
      },
      {
        title: "River Training & Gabion Works",
        details: "Hexagonal 80×100mm and 100×120mm gabion box fabrication, stone filling, launching aprons, and sal-wood/bamboo spurs.",
      },
      {
        title: "Bio-Engineering & Tubewell Drilling",
        details: "Jute netting, grass slips, palisades, rotary rig drilling in soft/medium/hard formations, and aquifer pump testing.",
      },
    ],
    practicalUseCases: [
      "Canal Rehabilitation & Surface Irrigation BOQs",
      "River Training, Embankment & Gabion Protection Estimates",
      "Deep & Shallow Tubewell Irrigation Projects",
      "Hillside Bio-Engineering & Slope Stabilization Works",
    ],
    faqs: [
      {
        q: "Does the Irrigation Norms PDF include gabion box wire weights and labour?",
        qNp: "के सिँचाइ नर्म्समा ग्याबियन बक्सको तारको तौल र ज्याला विवरण छ?",
        a: "Yes, Section 16 provides complete GI wire, selvedge wire, tying wire weights (kg), and skilled/unskilled man-days for all standard gabion box sizes (2×1×1m, 3×1×1m, 2×1×0.5m, etc.).",
      },
      {
        q: "Can I get Irrigation Norms in editable Excel (.xlsx) format?",
        qNp: "के सिँचाइ नर्म्स एक्सेल (Excel) फर्म्याटमा पाउन सकिन्छ?",
        a: "Yes, click the WhatsApp or Email button in the Excel Request section to receive editable rate analysis sheets for your district.",
      },
    ],
    accentColor: "emerald",
    badgeText: "Irrigation Official Norms",
  },
  {
    slug: "water-supply-and-sewerage-2083",
    shortTitle: "Water Supply & Sewerage",
    title: "Norms for Rate Analysis – Water Supply and Sewerage 2083",
    titleNp: "खानेपानी तथा ढल निकास दर विश्लेषण नर्म्स २०८३",
    department: "Department of Water Supply and Sewerage Management (DWSSM)",
    departmentNp: "खानेपानी तथा ढल निकास विभाग (DWSSM)",
    fiscalYear: "2083/84",
    localFileName: "Norms for Rate Analysis- Water supply and Sewerage, 2083.pdf",
    releaseAssetName: "Norms.for.Rate.Analysis-.Water.supply.and.Sewerage.2083.pdf",
    fileSizeLabel: "57.23 MB",
    fileSizeBytes: 60010000,
    seoTitle: "Updated Water Supply and Sewerage Norms 2083 Nepal PDF Download",
    seoDescription:
      "Download the updated Norms for Rate Analysis – Water Supply and Sewerage 2083 Nepal PDF for free. Official DWSSM norms for HDPE/GI/DI pipe laying, trench excavation, reservoirs, and sewer lines.",
    keywords: [
      "water supply and sewerage norms 2083 nepal",
      "dwssm rate analysis norms pdf",
      "hdpe pipe laying norms nepal",
      "gi pipe fitting rate analysis nepal",
      "खानेपानी तथा ढल निकास नर्म्स २०८३",
      "sewerage norms nepal",
      "water supply boq norms nepal",
    ],
    heroSummary:
      "Official DWSSM Rate Analysis Norms 2083 for rural and urban water supply schemes, HDPE/GI/DI/RCC pipeline laying, butt welding, intake/RWT structures, and sewerage networks.",
    heroSummaryNp:
      "खानेपानी तथा ढल निकास आयोजनाहरूको पाइपलाइन बिछ्याउने (HDPE, GI, DI, RCC), ट्याङ्की निर्माण, इन्टेक, भल्भ च्याम्बर र ढल निर्माणको आधिकारिक दर विश्लेषण नर्म्स।",
    overview: [
      "Water supply and sanitation projects across Nepal's hills and Terai require precise estimation of trenching, pipe joining, fitting installation, and hydraulic testing. The Water Supply and Sewerage Norms 2083 standardize these calculations for federal, provincial, and local-level WASH schemes.",
      "It details labour and tool multipliers for HDPE pipe butt-fusion welding (20mm to 180mm+ outer diameter), GI and DI/CI pipe laying, lead/hemp jointing, sluice valves, air valves, RCC sewer pipe laying, manholes, and reservoir tank waterproofing.",
      "Engineers can pair these pipeline norms with updated District Rates to build accurate BOQs for gravity-flow, pumping, and urban sewerage projects.",
    ],
    keyChapters: [
      {
        title: "Pipe Trench Excavation & Backfilling",
        details: "Trench cutting in soft soil, boulder-mixed soil, and hard rock along with 20cm layered backfilling and compaction.",
      },
      {
        title: "HDPE, GI, DI & CI Pipe Laying & Jointing",
        details: "Plumber, helper, and unskilled man-days, butt-welding fuel/generator hours, and fitting percentages.",
      },
      {
        title: "RCC Sewer Pipes, Stoneware Pipes & Manholes",
        details: "15cm to 120cm diameter RCC pipe laying with 1:2 cement-sand mortar, jute, and bitumen jointing.",
      },
      {
        title: "Intakes, Reservoir Tanks (RVT) & Valve Chambers",
        details: "Waterproof plastering, ferro-cement/RCC tank works, and sluice/non-return valve installation.",
      },
    ],
    practicalUseCases: [
      "Rural & Urban Drinking Water Supply Project BOQs",
      "Municipal Sewerage & Stormwater Drainage Estimates",
      "HDPE/GI Pipeline Porterage & Trenching Costing",
      "WASH & NGO/INGO Community Water Scheme Estimates",
    ],
    faqs: [
      {
        q: "Does Water Supply Norms 2083 include HDPE butt-welding and GI pipe laying?",
        qNp: "के खानेपानी नर्म्स २०८३ मा HDPE र GI पाइप बिछ्याउने विवरण छ?",
        a: "Yes, it covers labour, generator/heating plate usage, fuel, and tool multipliers for HDPE, GI, CI/DI, and RCC pipes across standard diameters.",
      },
      {
        q: "How can I get Water Supply and Sewerage Norms 2083 in Excel?",
        qNp: "खानेपानी तथा ढल निकास नर्म्स एक्सेल (Excel) मा कसरी पाउने?",
        a: "Use the 'Request Excel Format' WhatsApp or Email buttons on this page to request the editable Excel rate analysis workbook.",
      },
    ],
    accentColor: "cyan",
    badgeText: "DWSSM Official Norms",
  },
  {
    slug: "trail-bridge-2083",
    shortTitle: "Trail Bridge Norms",
    title: "Norms for Rate Analysis – Trail Bridge 2083",
    titleNp: "झोलुङ्गे पुल (ट्रेल ब्रिज) दर विश्लेषण नर्म्स २०८३",
    department: "Department of Local Infrastructure (DoLI) / Department of Roads (DoR)",
    departmentNp: "स्थानीय पूर्वाधार विभाग / सडक विभाग, नेपाल सरकार",
    fiscalYear: "2083/84",
    localFileName: "Norms for Rate Analysis-Trial Bridge, 2083.pdf",
    releaseAssetName: "Norms.for.Rate.Analysis-Trial.Bridge.2083.pdf",
    fileSizeLabel: "2.25 MB",
    fileSizeBytes: 2359296,
    seoTitle: "Trail Bridge Norms 2083 Nepal PDF Download | Suspension Bridge Rate Analysis",
    seoDescription:
      "Download official Norms for Rate Analysis – Trail Bridge 2083 Nepal PDF for free. Complete DoR/DoLI norms for suspension and suspended trail bridge towers, cable hoisting, walkways, and maintenance.",
    keywords: [
      "trail bridge norms 2083 nepal",
      "suspension bridge rate analysis norms nepal",
      "doli trail bridge norms pdf",
      "झोलुङ्गे पुल दर विश्लेषण नर्म्स २०८३",
      "suspended bridge norms nepal",
      "cable hoisting norms trail bridge",
      "trail bridge maintenance norms",
    ],
    heroSummary:
      "Official Trail Bridge Rate Analysis Norms 2083 covering suspension & suspended trail bridge tower erection, steel wire rope hoisting, walkway assembly, and bridge maintenance.",
    heroSummaryNp:
      "झोलुङ्गे पुल (Suspension र Suspended Trail Bridge) को टावर जडान, लठ्ठा तान्ने (Cable Hoisting), डेक/वाकवे जडान, र मर्मतसम्भारको आधिकारिक दर विश्लेषण नर्म्स २०८३।",
    overview: [
      "Trail bridges are the lifeline of rural hill and mountain connectivity across Nepal. The Norms for Rate Analysis: Trail Bridge 2083 standardizes labour man-days and auxiliary materials (bamboo scaffolding, dori, coal tar, kerosene, red oxide zinc chromate, polythene enamel) for both new construction and major maintenance.",
      "It provides exact norms per meter or per kg for porterage of steel parts and wire ropes, erection of towers (<15m and >15m), truss erection, hoisting of 13mm to 40mm cables, pretensioning of windguy/handrail cables, and replacing suspenders or crossbeams.",
      "Municipal engineers, TBSU/DoLI technical staff, and trail bridge contractors can download this crisp official PDF directly for free.",
    ],
    keyChapters: [
      {
        title: "Porterage of Steel Parts & Wire Ropes (Ref. SS 411–412)",
        details: "Unskilled porter man-days per kg per km for heavy steel bridge components and coiled wire ropes.",
      },
      {
        title: "Tower, Truss & Cable Hoisting Works (Ref. SS 571–574)",
        details: "Tower erection (<15m & >15m), bamboo/dori scaffolding, and hoisting 13mm, 26mm, 32mm, 36mm, and 40mm cables.",
      },
      {
        title: "Walkway Deck, Coal Tar & Pretensioning (Ref. SS 575–632)",
        details: "Suspension vs suspended walkway fitting, coal tar/kerosene application, and cable sag pretensioning.",
      },
      {
        title: "Trail Bridge Maintenance & Dismantling (Ref. SS 641–661)",
        details: "Replacing suspenders, crossbeams, wiremesh netting, repainting steel parts, and dismantling N-type/D-type bridges.",
      },
    ],
    practicalUseCases: [
      "Municipality & Rural Trail Bridge BOQ Preparation",
      "Suspension & Suspended Bridge Maintenance Estimates",
      "Wire Rope Hoisting & Tower Erection Labour Budgeting",
      "TBSU / DoLI Technical Inspection & Bill Verification",
    ],
    faqs: [
      {
        q: "Does Trail Bridge Norms 2083 cover both Suspension and Suspended bridges?",
        qNp: "के झोलुङ्गे पुल नर्म्स २०८३ मा सस्पेन्सन र सस्पेन्डेड दुवै पुल समावेश छन्?",
        a: "Yes, it specifies separate man-days and material quantities for both Suspension and Suspended trail bridges across erection, walkway fitting, and maintenance.",
      },
      {
        q: "Can I request Trail Bridge Norms 2083 in Excel (.xlsx)?",
        qNp: "के झोलुङ्गे पुल नर्म्स एक्सेल (Excel) मा पाउन सकिन्छ?",
        a: "Yes, click the WhatsApp or Email Excel Request button on this page to get editable Excel rate analysis templates.",
      },
    ],
    accentColor: "violet",
    badgeText: "DoR / DoLI 2083 Norms",
  },
];

export function getNormBySlug(slug: string): NormsCategory | undefined {
  return NORMS_CATEGORIES.find((n) => n.slug === slug);
}

export function getNormPdfUrl(slug: string, mode: "download" | "view" = "download"): string {
  return `/api/norms/pdf/${encodeURIComponent(slug)}?mode=${mode}`;
}
