"use client";

import React, { useMemo, useState } from "react";
import { Boxes, Layers, PaintBucket, Wrench, Plus, Trash2, Copy, Check } from "lucide-react";

type Tab = "concrete" | "brick" | "plaster" | "steel";
type DimUnit = "m" | "ft";

const CFT_PER_M3 = 35.3147;
const BAG_VOL_M3 = 0.0347; // 50 kg cement bag ≈ 0.0347 m³
const FT_TO_M = 0.3048;

const MIX_GRADES = {
  M10: { label: "M10 (1 : 3 : 6) – Lean / PCC", c: 1, s: 3, a: 6 },
  M15: { label: "M15 (1 : 2 : 4) – PCC / Footing", c: 1, s: 2, a: 4 },
  M20: { label: "M20 (1 : 1.5 : 3) – RCC Slab / Beam", c: 1, s: 1.5, a: 3 },
  M25: { label: "M25 (1 : 1 : 2) – Heavy RCC / Column", c: 1, s: 1, a: 2 },
} as const;

type MixKey = keyof typeof MIX_GRADES;

type RebarRow = { id: number; dia: number; length: string; unit: DimUnit; qty: string };

export function MaterialCalculatorClient({
  initialTab = "concrete",
}: {
  initialTab?: Tab;
} = {}) {
  const [tab, setTab] = useState<Tab>(initialTab);
  const [copied, setCopied] = useState(false);

  // Concrete state
  const [cUnit, setCUnit] = useState<DimUnit>("ft");
  const [cLen, setCLen] = useState("10");
  const [cWid, setCWid] = useState("10");
  const [cThk, setCThk] = useState("0.5");
  const [cGrade, setCGrade] = useState<MixKey>("M20");

  // Brickwork state
  const [bUnit, setBUnit] = useState<DimUnit>("ft");
  const [bLen, setBLen] = useState("12");
  const [bHgt, setBHgt] = useState("10");
  const [bWall, setBWall] = useState<"115" | "230">("230");
  const [bRatio, setBRatio] = useState<"4" | "5" | "6">("5");

  // Plaster state
  const [pUnit, setPUnit] = useState<DimUnit>("ft");
  const [pLen, setPLen] = useState("12");
  const [pHgt, setPHgt] = useState("10");
  const [pThk, setPThk] = useState<"12" | "15" | "20">("12");
  const [pRatio, setPRatio] = useState<"3" | "4" | "5" | "6">("4");

  // Steel state
  const [rows, setRows] = useState<RebarRow[]>([
    { id: 1, dia: 12, length: "12", unit: "m", qty: "10" },
    { id: 2, dia: 16, length: "12", unit: "m", qty: "8" },
  ]);

  const num = (v: string) => Math.max(0, parseFloat(v) || 0);
  const toM = (v: number, u: DimUnit) => (u === "m" ? v : v * FT_TO_M);

  // Concrete calculation
  const concrete = useMemo(() => {
    const wetM3 = toM(num(cLen), cUnit) * toM(num(cWid), cUnit) * toM(num(cThk), cUnit);
    const dryM3 = wetM3 * 1.54;
    const g = MIX_GRADES[cGrade];
    const sum = g.c + g.s + g.a;
    const cementM3 = (g.c / sum) * dryM3;
    const bags = cementM3 / BAG_VOL_M3;
    const sandM3 = (g.s / sum) * dryM3;
    const aggM3 = (g.a / sum) * dryM3;
    return {
      wetM3,
      wetCft: wetM3 * CFT_PER_M3,
      bags,
      sandM3,
      sandCft: sandM3 * CFT_PER_M3,
      aggM3,
      aggCft: aggM3 * CFT_PER_M3,
    };
  }, [cLen, cWid, cThk, cUnit, cGrade]);

  // Brickwork calculation (Nepal brick 230x115x57 mm + 10mm mortar => 240x125x67 mm)
  const brick = useMemo(() => {
    const thkM = bWall === "230" ? 0.23 : 0.115;
    const wallM3 = toM(num(bLen), bUnit) * toM(num(bHgt), bUnit) * thkM;
    const nominalBrickVol = 0.24 * 0.125 * 0.067;
    const actualBrickVol = 0.23 * 0.115 * 0.057;
    const bricksExact = wallM3 / nominalBrickVol;
    const bricksWithWastage = Math.ceil(bricksExact * 1.05);
    const wetMortar = Math.max(0, wallM3 - bricksExact * actualBrickVol);
    const dryMortar = wetMortar * 1.33;
    const sandRatio = Number(bRatio);
    const sum = 1 + sandRatio;
    const cementM3 = (1 / sum) * dryMortar;
    const bags = cementM3 / BAG_VOL_M3;
    const sandM3 = (sandRatio / sum) * dryMortar;
    return {
      wallM3,
      bricks: bricksWithWastage,
      bags,
      sandM3,
      sandCft: sandM3 * CFT_PER_M3,
    };
  }, [bLen, bHgt, bUnit, bWall, bRatio]);

  // Plaster calculation
  const plaster = useMemo(() => {
    const areaM2 = toM(num(pLen), pUnit) * toM(num(pHgt), pUnit);
    const wetM3 = areaM2 * (Number(pThk) / 1000);
    const dryM3 = wetM3 * 1.33;
    const sandRatio = Number(pRatio);
    const sum = 1 + sandRatio;
    const cementM3 = (1 / sum) * dryM3;
    const bags = cementM3 / BAG_VOL_M3;
    const sandM3 = (sandRatio / sum) * dryM3;
    return {
      areaM2,
      areaSqft: areaM2 * 10.7639,
      bags,
      sandM3,
      sandCft: sandM3 * CFT_PER_M3,
    };
  }, [pLen, pHgt, pUnit, pThk, pRatio]);

  // Steel calculation
  const steel = useMemo(() => {
    const items = rows.map((r) => {
      const lenM = toM(num(r.length), r.unit);
      const qty = num(r.qty);
      const kgPerM = (r.dia * r.dia) / 162;
      const totalKg = kgPerM * lenM * qty;
      return { ...r, kgPerM, totalKg };
    });
    const totalKg = items.reduce((s, x) => s + x.totalKg, 0);
    return { items, totalKg, totalMt: totalKg / 1000 };
  }, [rows]);

  const addRow = () =>
    setRows((prev) => [
      ...prev,
      { id: Date.now(), dia: 12, length: "12", unit: "m", qty: "1" },
    ]);

  const removeRow = (id: number) =>
    setRows((prev) => (prev.length > 1 ? prev.filter((r) => r.id !== id) : prev));

  const updateRow = (id: number, patch: Partial<RebarRow>) =>
    setRows((prev) => prev.map((r) => (r.id === id ? { ...r, ...patch } : r)));

  const copyResults = async () => {
    let summary = "";
    if (tab === "concrete") {
      summary = `Concrete (${cGrade}) - ${concrete.wetM3.toFixed(2)} m³ (${concrete.wetCft.toFixed(1)} cft):\nCement: ${Math.ceil(concrete.bags)} bags (${concrete.bags.toFixed(1)})\nSand: ${concrete.sandCft.toFixed(1)} cft (${concrete.sandM3.toFixed(2)} m³)\nAggregate: ${concrete.aggCft.toFixed(1)} cft (${concrete.aggM3.toFixed(2)} m³)`;
    } else if (tab === "brick") {
      summary = `Brickwork (${bWall}mm, 1:${bRatio}) - ${brick.wallM3.toFixed(2)} m³:\nBricks (incl. 5% wastage): ${brick.bricks} nos\nCement: ${Math.ceil(brick.bags)} bags\nSand: ${brick.sandCft.toFixed(1)} cft`;
    } else if (tab === "plaster") {
      summary = `Plaster (${pThk}mm, 1:${pRatio}) - ${plaster.areaM2.toFixed(2)} m²:\nCement: ${Math.ceil(plaster.bags)} bags (${plaster.bags.toFixed(1)})\nSand: ${plaster.sandCft.toFixed(1)} cft`;
    } else {
      summary = `Steel / Rebar Total Weight: ${steel.totalKg.toFixed(2)} kg (${steel.totalMt.toFixed(3)} MT)`;
    }
    const tabUrls: Record<Tab, string> = {
      concrete: "www.erganesh.com.np/concrete-calculator",
      brick: "www.erganesh.com.np/brickwork-calculator",
      plaster: "www.erganesh.com.np/plaster-calculator",
      steel: "www.erganesh.com.np/steel-weight-calculator",
    };
    try {
      await navigator.clipboard.writeText(`${summary}\nCalculated on ${tabUrls[tab]}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  const inputCls =
    "w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-900 shadow-sm outline-none transition focus:border-navy-600 focus:ring-2 focus:ring-navy-600/15";

  const tabs: { id: Tab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: "concrete", label: "Concrete (PCC/RCC)", icon: Boxes },
    { id: "brick", label: "Brickwork", icon: Layers },
    { id: "plaster", label: "Plaster", icon: PaintBucket },
    { id: "steel", label: "Steel / Rebar (BBS)", icon: Wrench },
  ];

  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white/95 p-5 sm:p-7 shadow-2xl text-slate-900">
      {/* Tabs */}
      <div className="flex flex-wrap gap-2 mb-6 border-b border-slate-200 pb-4">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-semibold transition ${
              tab === t.id
                ? "bg-navy-700 text-white shadow-sm"
                : "border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
            }`}
          >
            <t.icon className="w-4 h-4" />
            {t.label}
          </button>
        ))}
      </div>

      {/* Concrete Tab */}
      {tab === "concrete" && (
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-slate-800">Dimensions &amp; Mix Grade</h2>
              <div className="flex rounded-lg border border-slate-200 bg-white p-0.5 text-xs font-semibold">
                {(["ft", "m"] as DimUnit[]).map((u) => (
                  <button
                    key={u}
                    type="button"
                    onClick={() => setCUnit(u)}
                    className={`rounded-md px-2.5 py-1 ${cUnit === u ? "bg-navy-700 text-white" : "text-slate-600"}`}
                  >
                    {u === "ft" ? "Feet" : "Meter"}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Length ({cUnit})</label>
                <input type="number" min="0" step="any" className={inputCls} value={cLen} onChange={(e) => setCLen(e.target.value)} />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Width ({cUnit})</label>
                <input type="number" min="0" step="any" className={inputCls} value={cWid} onChange={(e) => setCWid(e.target.value)} />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Thickness ({cUnit})</label>
                <input type="number" min="0" step="any" className={inputCls} value={cThk} onChange={(e) => setCThk(e.target.value)} />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Concrete Grade</label>
              <select className={inputCls} value={cGrade} onChange={(e) => setCGrade(e.target.value as MixKey)}>
                {(Object.keys(MIX_GRADES) as MixKey[]).map((k) => (
                  <option key={k} value={k}>{MIX_GRADES[k].label}</option>
                ))}
              </select>
            </div>
          </div>

          <ResultBox
            title={`Concrete Materials (${cGrade})`}
            subtitle={`Wet Volume: ${concrete.wetM3.toFixed(2)} m³ (${concrete.wetCft.toFixed(1)} cft)`}
            copied={copied}
            onCopy={copyResults}
            cards={[
              { label: "Cement (50 kg bags)", value: `${Math.ceil(concrete.bags)} bags`, sub: `Exact: ${concrete.bags.toFixed(2)} bags` },
              { label: "Sand (Fine Aggregate)", value: `${concrete.sandCft.toFixed(1)} cft`, sub: `${concrete.sandM3.toFixed(2)} m³` },
              { label: "Aggregate (Crushed Stone)", value: `${concrete.aggCft.toFixed(1)} cft`, sub: `${concrete.aggM3.toFixed(2)} m³` },
            ]}
            note="Calculated using dry volume factor 1.54 and 50 kg cement bag = 0.0347 m³."
          />
        </div>
      )}

      {/* Brickwork Tab */}
      {tab === "brick" && (
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-slate-800">Wall Dimensions &amp; Mortar</h2>
              <div className="flex rounded-lg border border-slate-200 bg-white p-0.5 text-xs font-semibold">
                {(["ft", "m"] as DimUnit[]).map((u) => (
                  <button key={u} type="button" onClick={() => setBUnit(u)} className={`rounded-md px-2.5 py-1 ${bUnit === u ? "bg-navy-700 text-white" : "text-slate-600"}`}>
                    {u === "ft" ? "Feet" : "Meter"}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Wall Length ({bUnit})</label>
                <input type="number" min="0" step="any" className={inputCls} value={bLen} onChange={(e) => setBLen(e.target.value)} />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Wall Height ({bUnit})</label>
                <input type="number" min="0" step="any" className={inputCls} value={bHgt} onChange={(e) => setBHgt(e.target.value)} />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Wall Thickness</label>
                <select className={inputCls} value={bWall} onChange={(e) => setBWall(e.target.value as "115" | "230")}>
                  <option value="230">9 inch (230 mm)</option>
                  <option value="115">4.5 inch (115 mm)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Mortar Ratio</label>
                <select className={inputCls} value={bRatio} onChange={(e) => setBRatio(e.target.value as "4" | "5" | "6")}>
                  <option value="4">1 : 4 (4.5&Prime; wall)</option>
                  <option value="5">1 : 5 (Standard)</option>
                  <option value="6">1 : 6 (9&Prime; wall)</option>
                </select>
              </div>
            </div>
          </div>

          <ResultBox
            title={`Brickwork Materials (1:${bRatio})`}
            subtitle={`Wall Volume: ${brick.wallM3.toFixed(2)} m³`}
            copied={copied}
            onCopy={copyResults}
            cards={[
              { label: "Bricks Required (incl. 5% wastage)", value: `${brick.bricks.toLocaleString()} nos`, sub: "Nepal brick 230×115×57 mm" },
              { label: "Cement (50 kg bags)", value: `${Math.ceil(brick.bags)} bags`, sub: `Exact: ${brick.bags.toFixed(2)} bags` },
              { label: "Sand", value: `${brick.sandCft.toFixed(1)} cft`, sub: `${brick.sandM3.toFixed(2)} m³` },
            ]}
            note="Based on standard Nepal chimney brick (230×115×57 mm) with 10 mm mortar joint."
          />
        </div>
      )}

      {/* Plaster Tab */}
      {tab === "plaster" && (
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-slate-800">Plaster Area &amp; Ratio</h2>
              <div className="flex rounded-lg border border-slate-200 bg-white p-0.5 text-xs font-semibold">
                {(["ft", "m"] as DimUnit[]).map((u) => (
                  <button key={u} type="button" onClick={() => setPUnit(u)} className={`rounded-md px-2.5 py-1 ${pUnit === u ? "bg-navy-700 text-white" : "text-slate-600"}`}>
                    {u === "ft" ? "Feet" : "Meter"}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Length ({pUnit})</label>
                <input type="number" min="0" step="any" className={inputCls} value={pLen} onChange={(e) => setPLen(e.target.value)} />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Height ({pUnit})</label>
                <input type="number" min="0" step="any" className={inputCls} value={pHgt} onChange={(e) => setPHgt(e.target.value)} />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Thickness</label>
                <select className={inputCls} value={pThk} onChange={(e) => setPThk(e.target.value as "12" | "15" | "20")}>
                  <option value="12">12 mm (Inner wall / ceiling)</option>
                  <option value="15">15 mm (Rough brick face)</option>
                  <option value="20">20 mm (Exterior / double coat)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Mortar Ratio</label>
                <select className={inputCls} value={pRatio} onChange={(e) => setPRatio(e.target.value as "3" | "4" | "5" | "6")}>
                  <option value="3">1 : 3 (Ceiling)</option>
                  <option value="4">1 : 4 (Standard wall)</option>
                  <option value="5">1 : 5</option>
                  <option value="6">1 : 6</option>
                </select>
              </div>
            </div>
          </div>

          <ResultBox
            title={`Plaster Materials (${pThk}mm, 1:${pRatio})`}
            subtitle={`Plaster Area: ${plaster.areaM2.toFixed(2)} m² (${plaster.areaSqft.toFixed(1)} sq.ft)`}
            copied={copied}
            onCopy={copyResults}
            cards={[
              { label: "Cement (50 kg bags)", value: `${Math.ceil(plaster.bags)} bags`, sub: `Exact: ${plaster.bags.toFixed(2)} bags` },
              { label: "Sand", value: `${plaster.sandCft.toFixed(1)} cft`, sub: `${plaster.sandM3.toFixed(2)} m³` },
            ]}
            note="Includes 1.33 dry volume & joint-filling allowance factor."
          />
        </div>
      )}

      {/* Steel / Rebar Tab */}
      {tab === "steel" && (
        <div className="space-y-5">
          <div className="overflow-x-auto rounded-2xl border border-slate-200">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="px-4 py-3">Diameter</th>
                  <th className="px-4 py-3">Length</th>
                  <th className="px-4 py-3">Unit</th>
                  <th className="px-4 py-3">Quantity</th>
                  <th className="px-4 py-3">Weight (kg)</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {steel.items.map((r) => (
                  <tr key={r.id}>
                    <td className="px-4 py-2.5">
                      <select
                        className="rounded-lg border border-slate-300 bg-white text-slate-900 px-2.5 py-1.5 text-sm font-medium focus:border-navy-600 focus:outline-none"
                        value={r.dia}
                        onChange={(e) => updateRow(r.id, { dia: Number(e.target.value) })}
                      >
                        {[8, 10, 12, 16, 20, 25, 32].map((d) => (
                          <option key={d} value={d} className="bg-white text-slate-900">{d} mm</option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-2.5">
                      <input
                        type="number"
                        min="0"
                        step="any"
                        className="w-24 rounded-lg border border-slate-300 bg-white text-slate-900 px-2.5 py-1.5 text-sm focus:border-navy-600 focus:outline-none"
                        value={r.length}
                        onChange={(e) => updateRow(r.id, { length: e.target.value })}
                      />
                    </td>
                    <td className="px-4 py-2.5">
                      <select
                        className="rounded-lg border border-slate-300 bg-white text-slate-900 px-2 py-1.5 text-sm focus:border-navy-600 focus:outline-none"
                        value={r.unit}
                        onChange={(e) => updateRow(r.id, { unit: e.target.value as DimUnit })}
                      >
                        <option value="m" className="bg-white text-slate-900">m</option>
                        <option value="ft" className="bg-white text-slate-900">ft</option>
                      </select>
                    </td>
                    <td className="px-4 py-2.5">
                      <input
                        type="number"
                        min="0"
                        step="1"
                        className="w-20 rounded-lg border border-slate-300 bg-white text-slate-900 px-2.5 py-1.5 text-sm focus:border-navy-600 focus:outline-none"
                        value={r.qty}
                        onChange={(e) => updateRow(r.id, { qty: e.target.value })}
                      />
                    </td>
                    <td className="px-4 py-2.5 font-semibold text-slate-900">
                      {r.totalKg.toFixed(2)} kg
                    </td>
                    <td className="px-4 py-2.5 text-right">
                      <button
                        type="button"
                        onClick={() => removeRow(r.id)}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                        aria-label="Remove bar row"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4">
            <button
              type="button"
              onClick={addRow}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50"
            >
              <Plus className="w-4 h-4" />
              Add Rebar Row
            </button>

            <div className="flex items-center gap-4 rounded-2xl border border-navy-200 bg-navy-50/60 px-5 py-3">
              <div>
                <p className="text-[11px] font-semibold uppercase text-slate-500">
                  Total Steel Weight (D² / 162)
                </p>
                <p className="text-xl font-bold text-navy-900">
                  {steel.totalKg.toFixed(2)} kg{" "}
                  <span className="text-sm font-semibold text-navy-700">
                    ({steel.totalMt.toFixed(3)} MT)
                  </span>
                </p>
              </div>
              <button
                type="button"
                onClick={copyResults}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-navy-700 hover:bg-navy-50"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? "Copied" : "Copy"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function ResultBox({
  title,
  subtitle,
  cards,
  note,
  copied,
  onCopy,
}: {
  title: string;
  subtitle: string;
  cards: { label: string; value: string; sub: string }[];
  note: string;
  copied: boolean;
  onCopy: () => void;
}) {
  return (
    <div className="rounded-2xl border border-navy-100 bg-gradient-to-br from-navy-50/60 via-white to-slate-50 p-5 flex flex-col justify-between">
      <div>
        <div className="flex items-start justify-between gap-2 mb-4">
          <div>
            <h2 className="text-sm font-bold text-navy-900 uppercase tracking-wide">{title}</h2>
            <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>
          </div>
          <button
            type="button"
            onClick={onCopy}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-navy-700 hover:bg-navy-50 shrink-0"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? "Copied" : "Copy"}
          </button>
        </div>

        <div className="grid gap-3">
          {cards.map((c) => (
            <div key={c.label} className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-slate-500">{c.label}</p>
                <p className="text-[11px] text-slate-400 mt-0.5">{c.sub}</p>
              </div>
              <p className="text-lg font-bold text-navy-800">{c.value}</p>
            </div>
          ))}
        </div>
      </div>
      <p className="mt-4 text-[11px] text-slate-500">{note}</p>
    </div>
  );
}
