"use client";

import dynamic from "next/dynamic";

export const LocationMapGenerator = dynamic(() => import("./LocationMapGenerator"), {
  ssr: false,
  loading: () => (
    <div className="rounded-2xl border border-slate-200/80 bg-white/95 p-10 text-center text-sm text-slate-500 shadow-2xl">
      Loading Study Area Map Generator…
    </div>
  ),
});
