"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Copy,
  Check,
  Droplets,
  Ruler,
  Layers,
  Info,
  ArrowRight,
  RotateCcw,
} from "lucide-react";

type SoilKey = "sandy" | "loamy" | "silty" | "clay";

const SOIL_TYPES: Record<
  SoilKey,
  { label: string; rate: number; note: string }
> = {
  sandy: {
    label: "Sandy / Gravelly Soil",
    rate: 40,
    note: "Good percolation (~40 L/m²/day). Standard soak pit works well.",
  },
  loamy: {
    label: "Loamy / Normal Soil",
    rate: 25,
    note: "Moderate percolation (~25 L/m²/day). Recommended for most Nepal sites.",
  },
  silty: {
    label: "Silty / Sandy Clay",
    rate: 15,
    note: "Slow percolation (~15 L/m²/day). Needs larger diameter or extra depth.",
  },
  clay: {
    label: "Heavy Clay Soil",
    rate: 10,
    note: "Very slow percolation (~10 L/m²/day). Consider dispersion trench or reed bed.",
  },
};

const PRESETS = [
  { label: "Small Family (5)", users: "5", depth: "1.2", ratio: "2.5" },
  { label: "Medium House (10)", users: "10", depth: "1.5", ratio: "3" },
  { label: "Joint Family (15)", users: "15", depth: "1.5", ratio: "3" },
  { label: "Hostel / Building (25)", users: "25", depth: "1.8", ratio: "3" },
];

const M_TO_FT = 3.28084;
const CFT_PER_M3 = 35.3147;

function roundUp(value: number, step = 0.05) {
  return Math.ceil(value / step) * step;
}

function toFtIn(meters: number) {
  const totalInches = Math.round(meters * 39.3701);
  const ft = Math.floor(totalInches / 12);
  const inch = totalInches % 12;
  return `${ft}'-${inch}"`;
}

export function SepticTankCalculatorClient() {
  const [users, setUsers] = useState("10");
  const [lpcd, setLpcd] = useState("100");
  const [sewageFactor, setSewageFactor] = useState("0.8");
  const [detentionDays, setDetentionDays] = useState("1.5");
  const [cleanYears, setCleanYears] = useState("2");
  const [depthM, setDepthM] = useState("1.5");
  const [freeboardM, setFreeboardM] = useState("0.3");
  const [ratioLW, setRatioLW] = useState("3");
  const [soil, setSoil] = useState<SoilKey>("loamy");
  const [soakDepthM, setSoakDepthM] = useState("2.5");
  const [copied, setCopied] = useState(false);

  const num = (v: string, fallback = 0) => {
    const n = parseFloat(v);
    return Number.isFinite(n) && n > 0 ? n : fallback;
  };

  const resetDefaults = () => {
    setUsers("10");
    setLpcd("100");
    setSewageFactor("0.8");
    setDetentionDays("1.5");
    setCleanYears("2");
    setDepthM("1.5");
    setFreeboardM("0.3");
    setRatioLW("3");
    setSoil("loamy");
    setSoakDepthM("2.5");
  };

  const result = useMemo(() => {
    const nUsers = Math.max(1, num(users, 10));
    const nLpcd = Math.max(40, num(lpcd, 100));
    const nFactor = Math.min(1, Math.max(0.5, num(sewageFactor, 0.8)));
    const nDetention = Math.max(1, num(detentionDays, 1.5));
    const nYears = Math.max(1, num(cleanYears, 2));
    const nDepth = Math.max(1.0, num(depthM, 1.5));
    const nFreeboard = Math.max(0.3, num(freeboardM, 0.3));
    const nRatio = Math.min(4, Math.max(2, num(ratioLW, 3)));
    const nSoakDepth = Math.max(1.0, num(soakDepthM, 2.5));
    const sludgeRate = 0.03; // m³ / person / year (30 L/person/yr, IS 2470)

    const dailyFlowLiters = nUsers * nLpcd * nFactor;
    const dailyFlowM3 = dailyFlowLiters / 1000;

    const liquidVolM3 = dailyFlowM3 * nDetention;
    const sludgeVolM3 = nUsers * sludgeRate * nYears;
    const requiredVolM3 = Math.max(1.0, liquidVolM3 + sludgeVolM3);

    // Minimum practical width 0.75m
    const reqArea = requiredVolM3 / nDepth;
    const rawW = Math.sqrt(reqArea / nRatio);
    const widthM = roundUp(Math.max(0.75, rawW), 0.05);
    const lengthM = roundUp(Math.max(widthM * nRatio, reqArea / widthM), 0.05);
    const totalDepthM = nDepth + nFreeboard;

    const providedVolM3 = lengthM * widthM * nDepth;
    const providedLiters = providedVolM3 * 1000;

    const chamber1M = (lengthM * 2) / 3;
    const chamber2M = lengthM / 3;

    // Soak pit: Sidewall absorption area A = Q(L/day) / percolation_rate(L/m²/day)
    const percRate = SOIL_TYPES[soil].rate;
    const requiredSoakArea = dailyFlowLiters / percRate;
    const soakDiaM = roundUp(
      Math.max(0.9, requiredSoakArea / (Math.PI * nSoakDepth)),
      0.05
    );
    const providedSoakArea = Math.PI * soakDiaM * nSoakDepth;

    // Approximate excavation volume (including 230mm wall + 150mm working space)
    const extL = lengthM + 0.46;
    const extW = widthM + 0.46;
    const excVolM3 = (extL + 0.3) * (extW + 0.3) * (totalDepthM + 0.25);

    // Approximate internal plaster area (walls + floor)
    const plasterAreaM2 =
      2 * (lengthM + widthM) * totalDepthM +
      2 * widthM * nDepth +
      lengthM * widthM;

    return {
      nUsers,
      dailyFlowLiters,
      dailyFlowM3,
      liquidVolM3,
      sludgeVolM3,
      requiredVolM3,
      providedVolM3,
      providedLiters,
      lengthM,
      widthM,
      liquidDepthM: nDepth,
      freeboardM: nFreeboard,
      totalDepthM,
      chamber1M,
      chamber2M,
      soakDiaM,
      soakDepthM: nSoakDepth,
      requiredSoakArea,
      providedSoakArea,
      excVolM3,
      plasterAreaM2,
      percRate,
    };
  }, [
    users,
    lpcd,
    sewageFactor,
    detentionDays,
    cleanYears,
    depthM,
    freeboardM,
    ratioLW,
    soil,
    soakDepthM,
  ]);

  const copySummary = async () => {
    const text = [
      `Septic Tank & Soak Pit Design (${result.nUsers} users)`,
      `Daily Sewage Flow: ${Math.round(result.dailyFlowLiters)} L/day (${result.dailyFlowM3.toFixed(2)} m³/day)`,
      `Required Capacity: ${result.requiredVolM3.toFixed(2)} m³ | Provided: ${result.providedVolM3.toFixed(2)} m³ (${Math.round(result.providedLiters)} L)`,
      `Internal Size (L × W × H): ${result.lengthM.toFixed(2)} m × ${result.widthM.toFixed(2)} m × ${result.totalDepthM.toFixed(2)} m (${toFtIn(result.lengthM)} × ${toFtIn(result.widthM)} × ${toFtIn(result.totalDepthM)})`,
      `Chambers: 1st = ${result.chamber1M.toFixed(2)} m (${toFtIn(result.chamber1M)}) | 2nd = ${result.chamber2M.toFixed(2)} m (${toFtIn(result.chamber2M)})`,
      `Soak Pit (${SOIL_TYPES[soil].label}): Dia = ${result.soakDiaM.toFixed(2)} m (${toFtIn(result.soakDiaM)}), Effective Depth = ${result.soakDepthM.toFixed(2)} m (${toFtIn(result.soakDepthM)})`,
      `Calculated on https://www.erganesh.com.np/septic-tank-calculator`,
    ].join("\n");

    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  const inputCls =
    "w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-900 shadow-sm outline-none transition focus:border-navy-600 focus:ring-2 focus:ring-navy-600/15";

  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white/95 p-5 sm:p-7 shadow-2xl text-slate-900">
      {/* Quick Presets */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6 border-b border-slate-200 pb-4">
        <div className="flex flex-wrap gap-2">
          {PRESETS.map((p) => {
            const active =
              users === p.users && depthM === p.depth && ratioLW === p.ratio;
            return (
              <button
                key={p.label}
                type="button"
                onClick={() => {
                  setUsers(p.users);
                  setDepthM(p.depth);
                  setRatioLW(p.ratio);
                }}
                className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                  active
                    ? "bg-navy-700 text-white shadow-sm"
                    : "border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                }`}
              >
                {p.label}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={resetDefaults}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 transition"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Inputs Column */}
        <div className="lg:col-span-5 space-y-5">
          <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5 space-y-4">
            <h2 className="text-sm font-bold text-slate-800 flex items-center gap-2">
              <Ruler className="w-4 h-4 text-navy-600" />
              Design Inputs (IS 2470 / Nepal Practice)
            </h2>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Number of Users
                </label>
                <input
                  type="number"
                  min="1"
                  step="1"
                  className={inputCls}
                  value={users}
                  onChange={(e) => setUsers(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Water Supply (LPCD)
                </label>
                <select
                  className={inputCls}
                  value={lpcd}
                  onChange={(e) => setLpcd(e.target.value)}
                >
                  <option value="70">70 LPCD (Basic)</option>
                  <option value="100">100 LPCD (Standard Nepal)</option>
                  <option value="135">135 LPCD (Urban / Full)</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Sewage Flow Factor
                </label>
                <select
                  className={inputCls}
                  value={sewageFactor}
                  onChange={(e) => setSewageFactor(e.target.value)}
                >
                  <option value="0.75">0.75 (75%)</option>
                  <option value="0.8">0.80 (80% Standard)</option>
                  <option value="0.85">0.85 (85%)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Detention Time (days)
                </label>
                <select
                  className={inputCls}
                  value={detentionDays}
                  onChange={(e) => setDetentionDays(e.target.value)}
                >
                  <option value="1">1.0 day (24 hrs)</option>
                  <option value="1.5">1.5 days (36 hrs)</option>
                  <option value="2">2.0 days (48 hrs)</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Desludging Interval
                </label>
                <select
                  className={inputCls}
                  value={cleanYears}
                  onChange={(e) => setCleanYears(e.target.value)}
                >
                  <option value="1">1 Year</option>
                  <option value="2">2 Years (Recommended)</option>
                  <option value="3">3 Years</option>
                  <option value="5">5 Years</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  L : W Ratio
                </label>
                <select
                  className={inputCls}
                  value={ratioLW}
                  onChange={(e) => setRatioLW(e.target.value)}
                >
                  <option value="2">2 : 1 (Compact)</option>
                  <option value="2.5">2.5 : 1</option>
                  <option value="3">3 : 1 (Standard)</option>
                  <option value="4">4 : 1 (Narrow)</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Liquid Depth (m)
                </label>
                <input
                  type="number"
                  min="1"
                  max="2.5"
                  step="0.1"
                  className={inputCls}
                  value={depthM}
                  onChange={(e) => setDepthM(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Freeboard (m)
                </label>
                <input
                  type="number"
                  min="0.3"
                  max="0.6"
                  step="0.05"
                  className={inputCls}
                  value={freeboardM}
                  onChange={(e) => setFreeboardM(e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* Soak Pit Soil Settings */}
          <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5 space-y-4">
            <h2 className="text-sm font-bold text-slate-800 flex items-center gap-2">
              <Droplets className="w-4 h-4 text-blue-600" />
              Soak Pit Parameters
            </h2>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Soil Type at Site
              </label>
              <select
                className={inputCls}
                value={soil}
                onChange={(e) => setSoil(e.target.value as SoilKey)}
              >
                {(Object.keys(SOIL_TYPES) as SoilKey[]).map((k) => (
                  <option key={k} value={k}>
                    {SOIL_TYPES[k].label} ({SOIL_TYPES[k].rate} L/m²/day)
                  </option>
                ))}
              </select>
              <p className="text-[11px] text-slate-500 mt-1.5">
                {SOIL_TYPES[soil].note}
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Soak Pit Effective Depth (m)
              </label>
              <input
                type="number"
                min="1"
                max="5"
                step="0.1"
                className={inputCls}
                value={soakDepthM}
                onChange={(e) => setSoakDepthM(e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* Results Column */}
        <div className="lg:col-span-7 space-y-5">
          {/* Primary Result Box */}
          <div className="rounded-2xl border border-navy-200 bg-navy-50/60 p-5">
            <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
              <div>
                <h2 className="text-base font-bold text-navy-900">
                  Recommended Septic Tank Size
                </h2>
                <p className="text-xs text-slate-600 mt-0.5">
                  Daily Flow: <strong>{Math.round(result.dailyFlowLiters)} L/day</strong> ({result.dailyFlowM3.toFixed(2)} m³/day) · Required Capacity:{" "}
                  <strong>{result.requiredVolM3.toFixed(2)} m³</strong>
                </p>
              </div>
              <button
                type="button"
                onClick={copySummary}
                className="inline-flex items-center gap-1.5 rounded-lg border border-navy-200 bg-white px-3 py-1.5 text-xs font-semibold text-navy-700 hover:bg-navy-100/60 transition"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    Copy
                  </>
                )}
              </button>
            </div>

            <div className="grid sm:grid-cols-3 gap-3 mb-4">
              <div className="rounded-xl bg-white border border-slate-200/80 p-3.5 shadow-sm">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  Length (L)
                </div>
                <div className="text-xl font-bold text-navy-800 mt-1">
                  {result.lengthM.toFixed(2)} m
                </div>
                <div className="text-xs text-slate-500">
                  {toFtIn(result.lengthM)} ({(result.lengthM * M_TO_FT).toFixed(2)} ft)
                </div>
              </div>

              <div className="rounded-xl bg-white border border-slate-200/80 p-3.5 shadow-sm">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  Width (W)
                </div>
                <div className="text-xl font-bold text-navy-800 mt-1">
                  {result.widthM.toFixed(2)} m
                </div>
                <div className="text-xs text-slate-500">
                  {toFtIn(result.widthM)} ({(result.widthM * M_TO_FT).toFixed(2)} ft)
                </div>
              </div>

              <div className="rounded-xl bg-white border border-slate-200/80 p-3.5 shadow-sm">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  Total Depth (H)
                </div>
                <div className="text-xl font-bold text-navy-800 mt-1">
                  {result.totalDepthM.toFixed(2)} m
                </div>
                <div className="text-xs text-slate-500">
                  {toFtIn(result.totalDepthM)} (incl. {result.freeboardM.toFixed(2)} m FB)
                </div>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-3 text-xs">
              <div className="rounded-xl bg-white/80 border border-slate-200 p-3">
                <div className="font-semibold text-slate-700 mb-1">
                  2-Chamber Split (Baffle Wall)
                </div>
                <p className="text-slate-600">
                  1st Chamber (2/3): <strong>{result.chamber1M.toFixed(2)} m</strong> ({toFtIn(result.chamber1M)})
                </p>
                <p className="text-slate-600">
                  2nd Chamber (1/3): <strong>{result.chamber2M.toFixed(2)} m</strong> ({toFtIn(result.chamber2M)})
                </p>
              </div>
              <div className="rounded-xl bg-white/80 border border-slate-200 p-3">
                <div className="font-semibold text-slate-700 mb-1">
                  Volume Breakdown
                </div>
                <p className="text-slate-600">
                  Liquid: <strong>{result.liquidVolM3.toFixed(2)} m³</strong> · Sludge: <strong>{result.sludgeVolM3.toFixed(2)} m³</strong>
                </p>
                <p className="text-slate-600">
                  Provided: <strong>{result.providedVolM3.toFixed(2)} m³</strong> ({Math.round(result.providedLiters).toLocaleString()} L)
                </p>
              </div>
            </div>
          </div>

          {/* Soak Pit Result */}
          <div className="rounded-2xl border border-blue-200 bg-blue-50/50 p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Droplets className="w-4 h-4 text-blue-600" />
                Recommended Soak Pit Size
              </h3>
              <span className="text-[11px] font-semibold bg-white border border-blue-200 text-blue-700 px-2.5 py-0.5 rounded-full">
                {SOIL_TYPES[soil].label}
              </span>
            </div>
            <div className="grid sm:grid-cols-3 gap-3">
              <div className="rounded-xl bg-white border border-blue-100 p-3">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  Internal Diameter
                </div>
                <div className="text-lg font-bold text-blue-800 mt-0.5">
                  {result.soakDiaM.toFixed(2)} m
                </div>
                <div className="text-xs text-slate-500">{toFtIn(result.soakDiaM)}</div>
              </div>
              <div className="rounded-xl bg-white border border-blue-100 p-3">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  Effective Depth
                </div>
                <div className="text-lg font-bold text-blue-800 mt-0.5">
                  {result.soakDepthM.toFixed(2)} m
                </div>
                <div className="text-xs text-slate-500">{toFtIn(result.soakDepthM)}</div>
              </div>
              <div className="rounded-xl bg-white border border-blue-100 p-3">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  Absorption Area
                </div>
                <div className="text-lg font-bold text-blue-800 mt-0.5">
                  {result.providedSoakArea.toFixed(1)} m²
                </div>
                <div className="text-xs text-slate-500">
                  Req: {result.requiredSoakArea.toFixed(1)} m²
                </div>
              </div>
            </div>
          </div>

          {/* Schematic SVG Section Diagram */}
          <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3 flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5" />
              Schematic Cross-Section (Not to Scale)
            </h3>
            <div className="overflow-x-auto">
              <svg
                viewBox="0 0 640 210"
                className="w-full min-w-[460px] h-auto"
                role="img"
                aria-label="Septic tank and soak pit schematic cross-section"
              >
                {/* Ground line */}
                <line x1="10" y1="36" x2="630" y2="36" stroke="#64748b" strokeWidth="1.5" strokeDasharray="6 4" />
                <text x="16" y="28" fontSize="10" fill="#475569" fontWeight="600">GL (Ground Level)</text>

                {/* Septic Tank outer walls */}
                <rect x="45" y="48" width="330" height="122" fill="#e2e8f0" stroke="#334155" strokeWidth="2" />
                {/* Freeboard space */}
                <rect x="57" y="58" width="306" height="24" fill="#f8fafc" />
                {/* Liquid zone */}
                <rect x="57" y="82" width="306" height="62" fill="#bae6fd" opacity="0.85" />
                {/* Sludge zone */}
                <rect x="57" y="144" width="306" height="16" fill="#94a3b8" opacity="0.7" />

                {/* Baffle wall (2/3 - 1/3) */}
                <rect x="255" y="58" width="10" height="102" fill="#334155" />
                {/* Baffle opening indicator */}
                <rect x="255" y="108" width="10" height="16" fill="#bae6fd" />

                {/* Inlet & Outlet T-pipes */}
                <line x1="20" y1="74" x2="72" y2="74" stroke="#0f172a" strokeWidth="5" />
                <line x1="72" y1="74" x2="72" y2="112" stroke="#0f172a" strokeWidth="4" />
                <text x="16" y="66" fontSize="9.5" fill="#0f172a" fontWeight="600">Inlet</text>

                {/* Pipe to Soak Pit */}
                <line x1="348" y1="80" x2="462" y2="80" stroke="#0f172a" strokeWidth="5" />
                <line x1="348" y1="80" x2="348" y2="112" stroke="#0f172a" strokeWidth="4" />
                <text x="385" y="72" fontSize="9.5" fill="#0f172a" fontWeight="600">To Soak Pit</text>

                {/* Vent pipe */}
                <line x1="95" y1="48" x2="95" y2="14" stroke="#334155" strokeWidth="4" />
                <text x="103" y="20" fontSize="9.5" fill="#334155" fontWeight="600">Vent</text>

                {/* Soak Pit */}
                <rect x="462" y="48" width="130" height="122" fill="#fef3c7" stroke="#78350f" strokeWidth="2" strokeDasharray="5 3" />
                <circle cx="490" cy="110" r="8" fill="#cbd5e1" stroke="#64748b" />
                <circle cx="522" cy="128" r="10" fill="#cbd5e1" stroke="#64748b" />
                <circle cx="556" cy="108" r="9" fill="#cbd5e1" stroke="#64748b" />
                <circle cx="508" cy="150" r="9" fill="#cbd5e1" stroke="#64748b" />
                <circle cx="548" cy="148" r="8" fill="#cbd5e1" stroke="#64748b" />
                <text x="527" y="66" textAnchor="middle" fontSize="10.5" fill="#78350f" fontWeight="700">SOAK PIT</text>
                <text x="527" y="80" textAnchor="middle" fontSize="9.5" fill="#78350f">Ø {result.soakDiaM.toFixed(2)} m</text>
                <text x="527" y="186" textAnchor="middle" fontSize="9.5" fill="#475569">Depth: {result.soakDepthM.toFixed(2)} m</text>

                {/* Labels */}
                <text x="155" y="116" textAnchor="middle" fontSize="10" fill="#0c4a6e" fontWeight="700">1st Chamber (2/3)</text>
                <text x="155" y="130" textAnchor="middle" fontSize="9.5" fill="#0c4a6e">{result.chamber1M.toFixed(2)} m</text>
                <text x="314" y="116" textAnchor="middle" fontSize="10" fill="#0c4a6e" fontWeight="700">2nd (1/3)</text>
                <text x="314" y="130" textAnchor="middle" fontSize="9.5" fill="#0c4a6e">{result.chamber2M.toFixed(2)} m</text>
                <text x="210" y="156" textAnchor="middle" fontSize="9" fill="#ffffff" fontWeight="600">Sludge Zone ({result.sludgeVolM3.toFixed(2)} m³)</text>
                <text x="210" y="188" textAnchor="middle" fontSize="10" fill="#1e293b" fontWeight="700">
                  Total Length L = {result.lengthM.toFixed(2)} m ({toFtIn(result.lengthM)}) · Width W = {result.widthM.toFixed(2)} m
                </text>
              </svg>
            </div>
          </div>

          {/* Excavation & Quick Links */}
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-2.5 text-xs text-slate-600">
              <Info className="w-4 h-4 text-navy-600 shrink-0 mt-0.5" />
              <div>
                Approx. Tank Excavation: <strong>{result.excVolM3.toFixed(1)} m³</strong> ({(result.excVolM3 * CFT_PER_M3).toFixed(0)} cft) · Internal Plaster: <strong>{result.plasterAreaM2.toFixed(1)} m²</strong>.
                <div className="text-[11px] text-slate-500 mt-0.5">
                  Note: Minimum distance between soak pit and drinking water well/boring should be ≥ 15 m.
                </div>
              </div>
            </div>
            <Link
              href="/material-calculator"
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-navy-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-navy-800 transition"
            >
              Estimate Materials <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
