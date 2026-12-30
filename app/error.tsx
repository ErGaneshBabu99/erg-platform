"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  RefreshCw,
  Home,
  Users,
  Pause,
  Play,
  Calculator,
  FileText,
  MapPin,
} from "lucide-react";

interface ErrorPageProps {
  error: Error & { digest?: string };
  reset: () => void;
}

const RETRY_SECONDS = 5;

const quickTools = [
  { label: "District Rates", href: "/district-rate", icon: FileText },
  { label: "Septic Tank Calc", href: "/septic-tank-calculator", icon: Calculator },
  { label: "Concrete Calc", href: "/concrete-calculator", icon: Calculator },
  { label: "Land Converter", href: "/land-converter", icon: MapPin },
];

export default function ErrorPage({ error, reset }: ErrorPageProps) {
  const [secondsLeft, setSecondsLeft] = useState(RETRY_SECONDS);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    console.error("[Error Boundary]", error);
  }, [error]);

  useEffect(() => {
    if (paused) return;
    if (secondsLeft <= 0) {
      reset();
      return;
    }
    const timer = window.setTimeout(() => {
      setSecondsLeft((prev) => prev - 1);
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [secondsLeft, paused, reset]);

  const progressPct = ((RETRY_SECONDS - secondsLeft) / RETRY_SECONDS) * 100;

  return (
    <main
      id="main-content"
      className="min-h-screen bg-[#060d16] text-white flex items-center justify-center px-4 py-12"
      role="main"
      aria-labelledby="error-heading"
    >
      <div className="w-full max-w-xl rounded-2xl border border-white/10 bg-[#0b192c] p-6 sm:p-9 shadow-2xl text-center">
        {/* Brand Badge */}
        <div className="inline-flex items-center gap-2 rounded-full border border-[#c8a84b]/30 bg-[#c8a84b]/10 px-3.5 py-1.5 text-xs font-semibold text-[#d4b86a] mb-6">
          <Users className="w-3.5 h-3.5" aria-hidden="true" />
          <span>High Traffic Moment · ER G Platform</span>
        </div>

        {/* Heading (Nepali + English) */}
        <h1
          id="error-heading"
          className="text-2xl sm:text-3xl font-bold tracking-tight text-white leading-snug mb-3"
        >
          अहिले धेरै प्रयोगकर्ता सक्रिय हुनुहुन्छ
        </h1>
        <p className="text-sm sm:text-base text-slate-300 leading-relaxed mb-2">
          एकैचोटि धेरै इन्जिनियर र प्रयोगकर्ताहरू वेबसाइटमा सक्रिय हुनुभएकोले यो पेज लोड हुन अलिकति समय लागिरहेको छ।
        </p>
        <p className="text-xs sm:text-sm text-slate-400 mb-6">
          Please wait <strong className="text-white">{secondsLeft} seconds</strong> — this page will refresh automatically.
        </p>

        {/* Auto-retry progress bar */}
        <div className="mb-6">
          <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-[#c8a84b] transition-all duration-1000 ease-linear"
              style={{ width: `${progressPct}%` }}
            />
          </div>
          <div className="mt-2 flex items-center justify-between text-xs text-slate-400">
            <span>
              {paused ? "Auto-refresh paused" : `Auto-refreshing in ${secondsLeft}s...`}
            </span>
            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              className="inline-flex items-center gap-1 font-medium text-slate-300 hover:text-white transition"
            >
              {paused ? <Play className="w-3 h-3" /> : <Pause className="w-3 h-3" />}
              {paused ? "Resume" : "Pause"}
            </button>
          </div>
        </div>

        {/* Primary Actions */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mb-7">
          <button
            type="button"
            onClick={() => {
              setSecondsLeft(RETRY_SECONDS);
              reset();
            }}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-[#c8a84b] hover:bg-[#d4b86a] px-6 py-3 text-sm font-semibold text-[#060d16] transition active:scale-[0.98]"
          >
            <RefreshCw className="w-4 h-4" aria-hidden="true" />
            Refresh Now
          </button>
          <Link
            href="/"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 hover:bg-white/10 px-6 py-3 text-sm font-semibold text-white transition"
          >
            <Home className="w-4 h-4" aria-hidden="true" />
            Go Home
          </Link>
        </div>

        {/* Stay on site: cached fast tools */}
        <div className="border-t border-white/10 pt-5 text-left">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 text-center mb-3">
            तबसम्म यी टुलहरू सिधै चलाउनुहोस्
          </p>
          <div className="grid grid-cols-2 gap-2.5">
            {quickTools.map((tool) => (
              <Link
                key={tool.href}
                href={tool.href}
                className="flex items-center gap-2 rounded-xl border border-white/10 bg-[#060d16]/70 px-3 py-2.5 text-xs font-medium text-slate-200 hover:border-[#c8a84b]/50 hover:text-white transition"
              >
                <tool.icon className="w-3.5 h-3.5 text-[#c8a84b] shrink-0" />
                <span className="truncate">{tool.label}</span>
              </Link>
            ))}
          </div>
        </div>

        {error.digest && (
          <p className="mt-5 text-[11px] text-slate-500 font-mono">
            Ref: {error.digest}
          </p>
        )}
      </div>
    </main>
  );
}
