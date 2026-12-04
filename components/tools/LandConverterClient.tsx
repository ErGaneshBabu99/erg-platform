"use client";

import React, { useMemo, useState } from "react";
import { ArrowLeftRight, Calculator, Copy, Check, RotateCcw, Sparkles } from "lucide-react";

// Exact Nepal standard conversion constants (in sq.ft)
const SQFT_PER_DAAM = 21.390625; // 5476 / 256
const SQFT_PER_PAISA = 85.5625; // 5476 / 64
const SQFT_PER_AANA = 342.25; // 5476 / 16
const SQFT_PER_ROPANI = 5476;

const SQFT_PER_DHUR = 182.25; // 72900 / 400
const SQFT_PER_KATTHA = 3645; // 72900 / 20
const SQFT_PER_BIGHA = 72900;

const SQFT_PER_SQM = 10.7639104167;
const SQFT_PER_HECTARE = 107639.104167;
const SQFT_PER_ACRE = 43560;

type InputMode = "ropani" | "bigha" | "sqft" | "sqm" | "hectare" | "acre";
type PriceUnit = "aana" | "ropani" | "kattha" | "dhur" | "bigha" | "sqft" | "sqm";

function decomposeRopani(totalSqft: number) {
  const totalDaam = totalSqft / SQFT_PER_DAAM;
  const r = Math.floor(totalDaam / 256);
  const remAfterR = totalDaam - r * 256;
  const a = Math.floor(remAfterR / 16);
  const remAfterA = remAfterR - a * 16;
  const p = Math.floor(remAfterA / 4);
  const d = +(remAfterA - p * 4).toFixed(2);
  return { r, a, p, d };
}

function decomposeBigha(totalSqft: number) {
  const totalDhur = totalSqft / SQFT_PER_DHUR;
  const b = Math.floor(totalDhur / 400);
  const remAfterB = totalDhur - b * 400;
  const k = Math.floor(remAfterB / 20);
  const d = +(remAfterB - k * 20).toFixed(2);
  return { b, k, d };
}

function formatNpr(amount: number): string {
  if (!Number.isFinite(amount) || amount <= 0) return "Rs. 0";
  return "Rs. " + Math.round(amount).toLocaleString("en-IN");
}

function formatCroreLakh(amount: number): string {
  if (!Number.isFinite(amount) || amount <= 0) return "";
  if (amount >= 10000000) {
    return `(${(amount / 10000000).toFixed(2)} Crore)`;
  }
  if (amount >= 100000) {
    return `(${(amount / 100000).toFixed(2)} Lakh)`;
  }
  return "";
}

export function LandConverterClient() {
  const [mode, setMode] = useState<InputMode>("ropani");

  // Ropani-Aana-Paisa-Daam inputs
  const [ropani, setRopani] = useState("0");
  const [aana, setAana] = useState("4");
  const [paisa, setPaisa] = useState("0");
  const [daam, setDaam] = useState("0");

  // Bigha-Kattha-Dhur inputs
  const [bigha, setBigha] = useState("0");
  const [kattha, setKattha] = useState("1");
  const [dhur, setDhur] = useState("0");

  // Direct scalar input
  const [scalar, setScalar] = useState("1369");

  // Valuation
  const [rate, setRate] = useState("");
  const [priceUnit, setPriceUnit] = useState<PriceUnit>("aana");
  const [copied, setCopied] = useState(false);

  const totalSqft = useMemo(() => {
    const n = (v: string) => Math.max(0, parseFloat(v) || 0);
    if (mode === "ropani") {
      return (
        n(ropani) * SQFT_PER_ROPANI +
        n(aana) * SQFT_PER_AANA +
        n(paisa) * SQFT_PER_PAISA +
        n(daam) * SQFT_PER_DAAM
      );
    }
    if (mode === "bigha") {
      return (
        n(bigha) * SQFT_PER_BIGHA +
        n(kattha) * SQFT_PER_KATTHA +
        n(dhur) * SQFT_PER_DHUR
      );
    }
    const s = n(scalar);
    if (mode === "sqft") return s;
    if (mode === "sqm") return s * SQFT_PER_SQM;
    if (mode === "hectare") return s * SQFT_PER_HECTARE;
    return s * SQFT_PER_ACRE;
  }, [mode, ropani, aana, paisa, daam, bigha, kattha, dhur, scalar]);

  const rapd = useMemo(() => decomposeRopani(totalSqft), [totalSqft]);
  const bkd = useMemo(() => decomposeBigha(totalSqft), [totalSqft]);

  const totalSqm = totalSqft / SQFT_PER_SQM;
  const totalHectare = totalSqft / SQFT_PER_HECTARE;
  const totalAcre = totalSqft / SQFT_PER_ACRE;

  const totalPrice = useMemo(() => {
    const r = Math.max(0, parseFloat(rate) || 0);
    if (!r || !totalSqft) return 0;
    const unitSqft: Record<PriceUnit, number> = {
      aana: SQFT_PER_AANA,
      ropani: SQFT_PER_ROPANI,
      kattha: SQFT_PER_KATTHA,
      dhur: SQFT_PER_DHUR,
      bigha: SQFT_PER_BIGHA,
      sqft: 1,
      sqm: SQFT_PER_SQM,
    };
    return (totalSqft / unitSqft[priceUnit]) * r;
  }, [rate, priceUnit, totalSqft]);

  const copySummary = async () => {
    const text = [
      `Ropani System: ${rapd.r}-${rapd.a}-${rapd.p}-${rapd.d} (R-A-P-D)`,
      `Bigha System: ${bkd.b}-${bkd.k}-${bkd.d} (B-K-D)`,
      `Sq. Feet: ${totalSqft.toFixed(2)} sq.ft`,
      `Sq. Meter: ${totalSqm.toFixed(2)} m²`,
      totalPrice > 0 ? `Estimated Value: ${formatNpr(totalPrice)} ${formatCroreLakh(totalPrice)}` : "",
      `Calculated on www.erganesh.com.np/land-converter`,
    ]
      .filter(Boolean)
      .join("\n");
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  const resetAll = () => {
    setRopani("0");
    setAana("4");
    setPaisa("0");
    setDaam("0");
    setBigha("0");
    setKattha("1");
    setDhur("0");
    setScalar("1369");
    setRate("");
  };

  const inputCls =
    "w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-900 shadow-sm outline-none transition focus:border-navy-600 focus:ring-2 focus:ring-navy-600/15";

  const modes: { id: InputMode; label: string }[] = [
    { id: "ropani", label: "Ropani · Aana · Paisa · Daam" },
    { id: "bigha", label: "Bigha · Kattha · Dhur" },
    { id: "sqft", label: "Sq. Feet (sq.ft)" },
    { id: "sqm", label: "Sq. Meter (m²)" },
    { id: "hectare", label: "Hectare" },
    { id: "acre", label: "Acre" },
  ];

  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white/95 p-5 sm:p-7 shadow-2xl text-slate-900">
      {/* Mode selector */}
      <div className="mb-6">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
            <ArrowLeftRight className="w-3.5 h-3.5 text-navy-600" />
            Select Input Unit System
          </span>
          <button
            type="button"
            onClick={resetAll}
            className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-800"
          >
            <RotateCcw className="w-3 h-3" />
            Reset
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          {modes.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setMode(m.id)}
              className={`rounded-xl px-3.5 py-2 text-xs sm:text-sm font-semibold transition ${
                mode === m.id
                  ? "bg-navy-700 text-white shadow-sm"
                  : "border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
      </div>

      {/* Input fields */}
      <div className="grid gap-6 lg:grid-cols-[1.05fr_1fr]">
        <div className="space-y-5">
          <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5">
            <h2 className="text-sm font-bold text-slate-800 mb-3">Enter Land Area</h2>

            {mode === "ropani" && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Ropani</label>
                  <input type="number" min="0" step="any" className={inputCls} value={ropani} onChange={(e) => setRopani(e.target.value)} />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Aana</label>
                  <input type="number" min="0" step="any" className={inputCls} value={aana} onChange={(e) => setAana(e.target.value)} />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Paisa</label>
                  <input type="number" min="0" step="any" className={inputCls} value={paisa} onChange={(e) => setPaisa(e.target.value)} />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Daam</label>
                  <input type="number" min="0" step="any" className={inputCls} value={daam} onChange={(e) => setDaam(e.target.value)} />
                </div>
              </div>
            )}

            {mode === "bigha" && (
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Bigha</label>
                  <input type="number" min="0" step="any" className={inputCls} value={bigha} onChange={(e) => setBigha(e.target.value)} />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Kattha</label>
                  <input type="number" min="0" step="any" className={inputCls} value={kattha} onChange={(e) => setKattha(e.target.value)} />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Dhur</label>
                  <input type="number" min="0" step="any" className={inputCls} value={dhur} onChange={(e) => setDhur(e.target.value)} />
                </div>
              </div>
            )}

            {mode !== "ropani" && mode !== "bigha" && (
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Area in {modes.find((x) => x.id === mode)?.label}
                </label>
                <input
                  type="number"
                  min="0"
                  step="any"
                  className={inputCls}
                  value={scalar}
                  onChange={(e) => setScalar(e.target.value)}
                />
              </div>
            )}

            {/* Quick presets */}
            <div className="mt-3 flex flex-wrap items-center gap-1.5">
              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500">
                <Sparkles className="h-3 w-3 text-amber-500" />
                Quick:
              </span>
              {[
                { label: "4 Aana (0-4-0-0)", fn: () => { setMode("ropani"); setRopani("0"); setAana("4"); setPaisa("0"); setDaam("0"); } },
                { label: "1 Ropani", fn: () => { setMode("ropani"); setRopani("1"); setAana("0"); setPaisa("0"); setDaam("0"); } },
                { label: "1 Kattha", fn: () => { setMode("bigha"); setBigha("0"); setKattha("1"); setDhur("0"); } },
                { label: "10 Dhur", fn: () => { setMode("bigha"); setBigha("0"); setKattha("0"); setDhur("10"); } },
              ].map((p) => (
                <button
                  key={p.label}
                  type="button"
                  onClick={p.fn}
                  className="rounded-full border border-slate-200 bg-white px-2.5 py-0.5 text-[11px] font-medium text-slate-700 hover:border-navy-400 hover:bg-navy-50"
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          {/* Optional Land Valuation Calculator */}
          <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5">
            <h2 className="flex items-center gap-1.5 text-sm font-bold text-slate-800 mb-3">
              <Calculator className="w-4 h-4 text-navy-600" />
              Land Price / Valuation Calculator{" "}
              <span className="font-normal text-xs text-slate-400">(optional)</span>
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Rate (NPR)
                </label>
                <input
                  type="number"
                  min="0"
                  placeholder="e.g. 3500000"
                  className={inputCls}
                  value={rate}
                  onChange={(e) => setRate(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Per Unit
                </label>
                <select
                  className={inputCls}
                  value={priceUnit}
                  onChange={(e) => setPriceUnit(e.target.value as PriceUnit)}
                >
                  <option value="aana">Per Aana</option>
                  <option value="ropani">Per Ropani</option>
                  <option value="kattha">Per Kattha</option>
                  <option value="dhur">Per Dhur</option>
                  <option value="bigha">Per Bigha</option>
                  <option value="sqft">Per Sq. Ft</option>
                  <option value="sqm">Per Sq. Meter</option>
                </select>
              </div>
            </div>
            {totalPrice > 0 && (
              <div className="mt-4 rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
                  Estimated Total Land Value
                </p>
                <p className="mt-0.5 text-xl font-bold text-emerald-900">
                  {formatNpr(totalPrice)}{" "}
                  <span className="text-sm font-semibold text-emerald-700">
                    {formatCroreLakh(totalPrice)}
                  </span>
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Live Converted Results */}
        <div className="rounded-2xl border border-navy-100 bg-gradient-to-br from-navy-50/60 via-white to-slate-50 p-4 sm:p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 mb-4">
              <h2 className="text-sm font-bold text-navy-900 uppercase tracking-wide">
                Converted Results
              </h2>
              <button
                type="button"
                onClick={copySummary}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-navy-700 hover:bg-navy-50"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    Copy Result
                  </>
                )}
              </button>
            </div>

            <div className="grid gap-3">
              <div className="rounded-xl border border-navy-200 bg-white p-4 shadow-sm">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  Hilly / Kathmandu System (R-A-P-D)
                </p>
                <p className="mt-1 text-xl font-bold text-navy-800">
                  {rapd.r} Ropani · {rapd.a} Aana · {rapd.p} Paisa · {rapd.d} Daam
                </p>
                <p className="mt-0.5 text-xs text-slate-500">
                  Total: {(totalSqft / SQFT_PER_ROPANI).toFixed(4)} Ropani |{" "}
                  {(totalSqft / SQFT_PER_AANA).toFixed(3)} Aana
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  Terai System (B-K-D)
                </p>
                <p className="mt-1 text-xl font-bold text-slate-900">
                  {bkd.b} Bigha · {bkd.k} Kattha · {bkd.d} Dhur
                </p>
                <p className="mt-0.5 text-xs text-slate-500">
                  Total: {(totalSqft / SQFT_PER_BIGHA).toFixed(4)} Bigha |{" "}
                  {(totalSqft / SQFT_PER_KATTHA).toFixed(3)} Kattha
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-slate-200 bg-white p-3.5">
                  <p className="text-[11px] font-semibold uppercase text-slate-500">Sq. Feet</p>
                  <p className="mt-1 text-lg font-bold text-slate-900">
                    {totalSqft.toLocaleString("en-US", { maximumFractionDigits: 2 })}
                  </p>
                  <p className="text-[11px] text-slate-400">sq.ft</p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-3.5">
                  <p className="text-[11px] font-semibold uppercase text-slate-500">Sq. Meter</p>
                  <p className="mt-1 text-lg font-bold text-slate-900">
                    {totalSqm.toLocaleString("en-US", { maximumFractionDigits: 2 })}
                  </p>
                  <p className="text-[11px] text-slate-400">m²</p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-3.5">
                  <p className="text-[11px] font-semibold uppercase text-slate-500">Hectare</p>
                  <p className="mt-1 text-lg font-bold text-slate-900">
                    {totalHectare.toFixed(4)}
                  </p>
                  <p className="text-[11px] text-slate-400">ha</p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-3.5">
                  <p className="text-[11px] font-semibold uppercase text-slate-500">Acre</p>
                  <p className="mt-1 text-lg font-bold text-slate-900">
                    {totalAcre.toFixed(4)}
                  </p>
                  <p className="text-[11px] text-slate-400">ac</p>
                </div>
              </div>
            </div>
          </div>

          <p className="mt-4 text-[11px] text-slate-500">
            Standard Nepal Survey Dept. values: 1 Ropani = 5,476 sq.ft (508.74 m²), 1 Bigha =
            72,900 sq.ft (6,772.63 m²).
          </p>
        </div>
      </div>
    </div>
  );
}
