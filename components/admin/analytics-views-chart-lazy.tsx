"use client";

import dynamic from "next/dynamic";

export const AnalyticsViewsChart = dynamic(
  () => import("./analytics-views-chart").then((m) => m.AnalyticsViewsChart),
  {
    ssr: false,
    loading: () => <div className="h-64 animate-pulse rounded-xl bg-gray-100 dark:bg-gray-800" />,
  }
);
