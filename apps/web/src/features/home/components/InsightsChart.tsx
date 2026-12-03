"use client";

import dynamic from "next/dynamic";

const InsightsChartContent = dynamic(
  () => import("./InsightsChartContent").then((m) => m.InsightsChartContent),
  {
    ssr: false,
    loading: () => (
      <div
        aria-hidden="true"
        className="aspect-2/1 sm:aspect-3/1! w-full animate-pulse bg-muted/40"
      />
    ),
  },
);

export function InsightsChart({
  series,
}: {
  series: Record<string, unknown>[];
}) {
  return <InsightsChartContent series={series} />;
}
