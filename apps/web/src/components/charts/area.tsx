"use client";

import { useMemo, useId } from "react";
import { curveNatural } from "@visx/curve";
import { AreaClosed } from "@visx/shape";
import { useChart } from "./chart-context";

// biome-ignore lint/suspicious/noExplicitAny: d3 curve factory type
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type CurveFactory = any;

export interface AreaProps {
  /** Key in data to use for y values */
  dataKey: string;
  /** Fill color (used as gradient start color) */
  fill?: string;
  /** Stroke color for the top edge of the area */
  stroke?: string;
  /** Opacity of the fill gradient (0-1). Default: 0.15 */
  fillOpacity?: number;
  /** Curve function. Default: curveNatural */
  curve?: CurveFactory;
}

/**
 * Renders a gradient-filled area under a line chart.
 * The gradient fades from `fillOpacity` at the top to transparent at the bottom.
 */
export function Area({
  dataKey,
  fill = "var(--chart-1)",
  stroke = "none",
  fillOpacity = 0.15,
  curve = curveNatural,
}: AreaProps) {
  const { data, xScale, yScale, xAccessor } = useChart();
  const reactId = useId();
  const gradientId = useMemo(
    () => `area-gradient-${dataKey}-${reactId}`,
    [dataKey, reactId],
  );

  const getY = useMemo(() => {
    return (d: Record<string, unknown>) => {
      const value = d[dataKey];
      return typeof value === "number" ? (yScale(value) ?? 0) : 0;
    };
  }, [dataKey, yScale]);

  return (
    <g className="chart-area">
      <defs>
        <linearGradient id={gradientId} x1="0" x2="0" y1="0" y2="1">
          <stop
            offset="0%"
            style={{ stopColor: fill, stopOpacity: fillOpacity }}
          />
          <stop offset="100%" style={{ stopColor: fill, stopOpacity: 0 }} />
        </linearGradient>
      </defs>
      <AreaClosed
        data={data}
        x={(d) => xScale(xAccessor(d)) ?? 0}
        y={getY}
        yScale={yScale}
        curve={curve}
        fill={`url(#${gradientId})`}
        stroke={stroke}
      />
    </g>
  );
}

Area.displayName = "Area";

export default Area;
