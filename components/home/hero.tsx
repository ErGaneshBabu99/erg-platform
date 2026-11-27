"use client";

import Image from "next/image";
import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Search, ArrowRight, FileText, BadgeCheck, Compass } from "lucide-react";
import { ScrollIndicator } from "@/components/home/scroll-indicator";

const PROVINCES = [
  "Koshi Province",
  "Madhesh Province",
  "Bagmati Province",
  "Gandaki Province",
  "Lumbini Province",
  "Karnali Province",
  "Sudurpashchim Province",
];

const STATS = [
  { value: "77", label: "Districts Rates" },
  { value: "7", label: "Provinces" },
  { value: "3,450m", label: "GIS Trail Range" },
  { value: "Free", label: "Always Open" },
];

const FOUNDER_SLIDES = [
  {
    src: "/images/founder/ganesh-1.jpg",
    label: "Er. Ganesh Chapagain",
    role: "Founder & Lead Civil Engineer",
    activity: "Leadership & Platform Architect",
  },
  {
    src: "/images/founder/ganesh-2.jpg",
    label: "Site Supervision & Inspection",
    role: "Structural Quality Assurance",
    activity: "On-site Field Practice",
  },
  {
    src: "/images/founder/ganesh-3.jpg",
    label: "Technical Project Analysis",
    role: "Government Norms & Estimation",
    activity: "Civil Engineering Research",
  },
  {
    src: "/images/founder/ganesh-4.jpg",
    label: "Field Survey & Topography",
    role: "High-Altitude GIS Trail Mapping",
    activity: "Phidim to Charrate (3,450m)",
  },
  {
    src: "/images/founder/ganesh-5.jpg",
    label: "Engineering Advisory & Review",
    role: "Consultation & Youth Mentorship",
    activity: "Infrastructure Consultation",
  },
];

export function Hero() {
  const [query, setQuery] = useState("");
  const [province, setProvince] = useState("");
  const [activeSlide, setActiveSlide] = useState(0);
  const router = useRouter();

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % FOUNDER_SLIDES.length);
    }, 3800);
    return () => clearInterval(timer);
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (query.trim()) params.set("q", query.trim());
    if (province) params.set("province", province);
    router.push(`/district-rate?${params.toString()}`);
  };

  return (
    <section className="relative overflow-hidden bg-navy-950 pt-16 pb-24 md:pt-24 md:pb-32 min-h-[88vh] flex flex-col justify-center">
      {/* Premium animated gradient mesh background */}
      <div className="absolute inset-0 mesh-gradient animate-gradient-shift pointer-events-none" />
      {/* Hero Background Images - Fading */}
<div className="absolute inset-0 pointer-events-none">
  <img
    src="/hero-bg1.png"
    alt=""
    className="absolute inset-0 w-full h-full object-cover opacity-[0.08] animate-fade-bg-1"
  />
  <img
    src="/hero-bg2.png"
    alt=""
    className="absolute inset-0 w-full h-full object-cover opacity-0 animate-fade-bg-2"
  />
</div>

     
      {/* Ambient floating orbs */}
      <div className="absolute top-10 right-[8%] w-72 h-72 bg-accent/10 rounded-full blur-3xl animate-float pointer-events-none" />
      <div className="absolute bottom-0 left-[5%] w-80 h-80 bg-navy-500/20 rounded-full blur-3xl animate-float-slow pointer-events-none" />

      {/* Floating geometric engineering shapes — subtle, decorative */}
      <div className="absolute inset-0 pointer-events-none hidden lg:block" aria-hidden="true">
        {/* Rotated square — blueprint corner motif */}
        <div className="absolute top-[18%] right-[18%] w-16 h-16 border border-accent/20 rounded-lg animate-drift" />
        {/* Circle ring */}
        <div className="absolute top-[55%] right-[10%] w-10 h-10 border border-white/10 rounded-full animate-drift-reverse" />
        {/* Dashed hexagon-ish rotated square */}
        <div className="absolute bottom-[20%] right-[28%] w-24 h-24 border border-dashed border-white/10 rounded-2xl animate-spin-slow" />
        {/* Small filled dot grid accent */}
        <div className="absolute top-[30%] right-[35%] w-2 h-2 bg-accent/40 rounded-full animate-float" />
        <div className="absolute top-[40%] right-[6%] w-1.5 h-1.5 bg-white/30 rounded-full animate-float-slow" />
        {/* Triangle-like rotated square, engineering blueprint feel */}
        <div className="absolute top-[12%] right-[42%] w-12 h-12 border border-navy-300/15 rotate-45 animate-drift" />
      </div>

      <div className="container-erg relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
          
          {/* Left Column: Greeting, Platform Feature Summary, Search & Actions */}
          <div className="lg:col-span-7 xl:col-span-7">
            {/* Welcoming Tag Badge */}
            <div
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-accent/15 border border-accent/30 text-accent text-xs font-semibold tracking-wide uppercase mb-5 animate-erg-fade-up"
              style={{ animationDelay: "0.05s" }}
            >
              <span className="w-2 h-2 rounded-full bg-accent animate-pulse" />
              <span>We Are Happy to Welcome You</span>
            </div>

            {/* Headline */}
            <h1
              className="text-3xl sm:text-4xl lg:text-5xl xl:text-6xl font-display font-bold text-white leading-[1.12] tracking-tight mb-4 max-w-2xl animate-erg-fade-up"
              style={{ animationDelay: "0.12s" }}
            >
              Welcome to <span className="text-gradient-gold">Er. Ganesh Platform</span>
            </h1>

            {/* Comprehensive Platform Features Summary */}
            <p
              className="text-navy-200 text-sm sm:text-base md:text-lg max-w-xl mb-6 leading-relaxed animate-erg-fade-up"
              style={{ animationDelay: "0.2s" }}
            >
              Nepal&apos;s unified digital engineering hub offering official Government District Rates, construction rate analysis, interactive offline GIS trekking navigation, and professional civil engineering expertise.
            </p>

            {/* Feature Highlights Grid */}
            <div
              className="grid grid-cols-2 gap-2.5 max-w-xl mb-7 animate-erg-fade-up"
              style={{ animationDelay: "0.25s" }}
            >
              <div className="flex items-center gap-2.5 p-2.5 rounded-xl bg-white/5 border border-white/10 hover:border-accent/40 transition-colors">
                <span className="text-xl shrink-0">🏛️</span>
                <div className="min-w-0">
                  <div className="text-white text-xs font-semibold">77 District Rates</div>
                  <div className="text-navy-300 text-[11px] truncate">Free PDFs &amp; search</div>
                </div>
              </div>
              <div className="flex items-center gap-2.5 p-2.5 rounded-xl bg-white/5 border border-white/10 hover:border-accent/40 transition-colors">
                <span className="text-xl shrink-0">📊</span>
                <div className="min-w-0">
                  <div className="text-white text-xs font-semibold">Rate Analysis</div>
                  <div className="text-navy-300 text-[11px] truncate">Norms &amp; cost estimation</div>
                </div>
              </div>
              <div className="flex items-center gap-2.5 p-2.5 rounded-xl bg-white/5 border border-white/10 hover:border-accent/40 transition-colors">
                <span className="text-xl shrink-0">🗺️</span>
                <div className="min-w-0">
                  <div className="text-white text-xs font-semibold">Offline GIS Map</div>
                  <div className="text-navy-300 text-[11px] truncate">Phidim to Charrate (3,450m)</div>
                </div>
              </div>
              <div className="flex items-center gap-2.5 p-2.5 rounded-xl bg-white/5 border border-white/10 hover:border-accent/40 transition-colors">
                <span className="text-xl shrink-0">📐</span>
                <div className="min-w-0">
                  <div className="text-white text-xs font-semibold">Engineering Solutions</div>
                  <div className="text-navy-300 text-[11px] truncate">Supervision &amp; consultation</div>
                </div>
              </div>
            </div>

            {/* Search form — glass card */}
            <form
              onSubmit={handleSearch}
              className="max-w-xl mb-6 animate-erg-scale-in"
              style={{ animationDelay: "0.32s" }}
            >
              <div className="focus-glow flex gap-2 p-1.5 glass rounded-xl shadow-[0_8px_32px_rgba(0,0,0,0.25)] transition-shadow duration-300">
                <div className="relative flex-1">
                  <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40 pointer-events-none" />
                  <input
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search district rates... e.g. Kathmandu, Panchthar"
                    className="w-full pl-10 pr-3 py-2.5 bg-transparent text-white placeholder-white/35 text-sm focus:outline-none"
                    aria-label="Search district"
                  />
                </div>
                <select
                  value={province}
                  onChange={(e) => setProvince(e.target.value)}
                  className="px-3 py-2.5 bg-white/8 text-white/70 text-sm rounded-lg focus:outline-none cursor-pointer border-0 appearance-none hidden sm:block transition-colors hover:bg-white/12"
                  aria-label="Filter by province"
                  style={{ minWidth: 120 }}
                >
                  <option value="" className="text-gray-900 bg-white">All Provinces</option>
                  {PROVINCES.map((p) => (
                    <option key={p} value={p} className="text-gray-900 bg-white">{p}</option>
                  ))}
                </select>
                <button
                  type="submit"
                  className="shine flex items-center gap-1.5 px-5 py-2.5 bg-accent hover:bg-accent-dark text-white text-sm font-semibold rounded-lg transition-all duration-200 hover:shadow-[0_4px_20px_rgba(200,168,75,0.4)] hover:-translate-y-0.5 whitespace-nowrap"
                >
                  Search
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Popular quick links */}
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 mt-3 px-1">
                <span className="text-white/30 text-xs">Popular:</span>
                {["Panchthar", "Kathmandu", "Lalitpur", "Jhapa", "Ilam"].map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => router.push(`/district-rate?q=${d}`)}
                    className="link-underline text-xs text-white/45 hover:text-white/85 transition-colors"
                  >
                    {d}
                  </button>
                ))}
              </div>
            </form>

            {/* CTA action buttons */}
            <div
              className="flex flex-wrap items-center gap-3 mb-8 animate-erg-fade-up"
              style={{ animationDelay: "0.38s" }}
            >
              <button
                onClick={() => router.push("/district-rate")}
                className="shine group flex items-center gap-2 px-6 py-3 bg-white hover:bg-gray-50 text-navy-900 text-sm font-bold rounded-xl transition-all duration-300 hover:shadow-[0_8px_24px_rgba(255,255,255,0.15)] hover:-translate-y-0.5"
              >
                <FileText className="w-4 h-4" />
                Browse 77 Districts
              </button>
              <button
                onClick={() => router.push("/map")}
                className="group flex items-center gap-2 px-6 py-3 glass text-accent hover:text-white text-sm font-semibold rounded-xl transition-all duration-300 hover:bg-accent/20 hover:-translate-y-0.5 border border-accent/30"
              >
                <Compass className="w-4 h-4 text-accent" />
                Interactive GIS Map
              </button>
            </div>
          </div>

          {/* Right Column: Founder's Dynamic Rectangular Showcase (Seamless Background Blend) */}
          <div className="lg:col-span-5 xl:col-span-5 flex justify-center lg:justify-end items-center py-4 lg:py-0 animate-erg-scale-in" style={{ animationDelay: "0.2s" }}>
            <div className="relative w-full max-w-[360px] sm:max-w-[400px] aspect-[4/5] sm:aspect-[3/4] rounded-2xl overflow-hidden border border-white/10 bg-navy-950/50 shadow-2xl backdrop-blur-sm group">
              {/* Soft ambient back-glow blending into navy hero */}
              <div className="absolute -inset-2 bg-gradient-to-tr from-accent/15 via-navy-500/10 to-transparent rounded-2xl blur-xl pointer-events-none" />

              {/* Dynamic Cycling Founder Photos */}
              {FOUNDER_SLIDES.map((slide, idx) => (
                <div
                  key={slide.src}
                  className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
                    activeSlide === idx ? "opacity-100 z-0" : "opacity-0 pointer-events-none"
                  }`}
                >
                  <Image
                    src={slide.src}
                    alt={slide.label}
                    fill
                    sizes="(max-width: 768px) 100vw, 420px"
                    className={`object-cover object-top transition-all duration-700 ${
                      idx === 0
                        ? "brightness-[1.18] contrast-[1.06] saturate-[1.08]"
                        : "brightness-[1.08] contrast-[1.04]"
                    }`}
                    priority={idx === 0}
                  />
                </div>
              ))}

              {/* Multi-angle ambient gradient overlays — blends photo seamlessly into the dark background */}
              {/* Crisp bottom fade: only anchors the lower 32% so the face, head, and torso stay 100% clean, clear and bright */}
              <div className="absolute inset-0 bg-gradient-to-t from-navy-950 via-navy-950/85 via-30% to-transparent pointer-events-none z-10" />
              {/* Very subtle side edge softening */}
              <div className="absolute inset-0 bg-gradient-to-r from-navy-950/20 via-transparent to-navy-950/20 pointer-events-none z-10" />

              {/* Thin architectural blueprint corner marks */}
              <div className="absolute top-2.5 left-2.5 w-3 h-3 border-t border-l border-accent/40 z-20 pointer-events-none" />
              <div className="absolute top-2.5 right-2.5 w-3 h-3 border-t border-r border-accent/40 z-20 pointer-events-none" />
              <div className="absolute bottom-2.5 left-2.5 w-3 h-3 border-b border-l border-accent/40 z-20 pointer-events-none" />
              <div className="absolute bottom-2.5 right-2.5 w-3 h-3 border-b border-r border-accent/40 z-20 pointer-events-none" />

              {/* Top Tag Pill */}
              <div className="absolute top-3.5 left-3.5 z-20">
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-navy-950/80 border border-white/10 text-[11px] font-medium text-white/90 backdrop-blur-md shadow-sm">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  <span>{FOUNDER_SLIDES[activeSlide].activity}</span>
                </div>
              </div>

              {/* Bottom Embedded Content — Naturally integrated into the dark fade */}
              <div className="absolute inset-x-0 bottom-0 p-5 z-20 text-left">
                <div className="flex items-center justify-between gap-2 mb-1">
                  <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-accent">
                    <BadgeCheck className="w-4 h-4 text-accent shrink-0" />
                    <span>Er. Ganesh Chapagain</span>
                    <span className="text-white/40 text-[10px] font-normal">| Nec Regd.</span>
                  </div>
                  <span className="text-[10px] text-white/40 font-mono">
                    0{activeSlide + 1} / 0{FOUNDER_SLIDES.length}
                  </span>
                </div>

                <h3 className="text-white font-display font-bold text-base sm:text-lg leading-snug">
                  {FOUNDER_SLIDES[activeSlide].label}
                </h3>
                <p className="text-navy-300 text-xs mt-0.5 line-clamp-1">
                  {FOUNDER_SLIDES[activeSlide].role}
                </p>

                {/* Progress indicator dashes */}
                <div className="flex items-center gap-1.5 mt-3 pt-3 border-t border-white/10">
                  {FOUNDER_SLIDES.map((_, i) => (
                    <button
                      key={i}
                      onClick={() => setActiveSlide(i)}
                      aria-label={`Slide ${i + 1}`}
                      className={`h-1 rounded-full transition-all duration-300 ${
                        activeSlide === i ? "w-6 bg-accent" : "w-2 bg-white/20 hover:bg-white/40"
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>

        </div>

        {/* Stats row */}
        <div
          className="flex flex-wrap gap-8 pt-8 border-t border-white/10 mt-8 animate-erg-fade-up"
          style={{ animationDelay: "0.45s" }}
        >
          {STATS.map((stat) => (
            <div key={stat.label} className="hover-lift cursor-default">
              <div className="text-2xl font-display font-bold text-white">{stat.value}</div>
              <div className="text-white/40 text-xs mt-0.5 font-medium">{stat.label}</div>
            </div>
          ))}
        </div>
      </div>

      <ScrollIndicator />
    </section>
  );
}
