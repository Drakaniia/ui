"use client";

import { cn } from "@/lib/utils";
import { LineChart, Line } from "@/components/charts/line-chart";
import { Area } from "@/components/charts/area";
import { Grid } from "@/components/charts/grid";
import { ChartTooltip } from "@/components/charts/tooltip";

export function InsightsChartContent({
  series,
}: {
  series: Record<string, unknown>[];
}) {
  return (
    <LineChart
      className={cn(
        "aspect-2/1 sm:aspect-3/1!",
        // The brand swatches are tuned per theme in the site config, so the
        // chart no longer needs its own light/dark overrides.
        "[--chart-1:var(--color-brand-red)] [--chart-2:var(--color-brand-orange)]",
      )}
      data={series}
      margin={{ top: 16, right: 32, bottom: 40, left: 32 }}
    >
      <Grid horizontal />
      {/* Area fills — rendered first so lines draw on top */}
      <Area dataKey="total_sessions" fill="var(--chart-2)" fillOpacity={0.12} />
      <Area
        dataKey="unique_visitors"
        fill="var(--chart-1)"
        fillOpacity={0.08}
      />
      {/* Lines — secondary (sessions) drawn first, primary (visitors) on top */}
      <Line dataKey="total_sessions" stroke="var(--chart-2)" strokeWidth={2} />
      <Line dataKey="unique_visitors" stroke="var(--chart-1)" strokeWidth={2} />
      <ChartTooltip
        rowLabels={{
          total_sessions: "Sessions",
          unique_visitors: "Unique Visitors",
        }}
      />
    </LineChart>
  );
}
