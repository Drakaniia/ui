"use client"

import { createPortal } from "react-dom"
import { cn } from "@/lib/utils"
import { useChart } from "./chart-context"

export interface ChartTooltipProps {
  /** Labels for each data key shown in the tooltip */
  rowLabels?: Record<string, string>
  /** Custom format function for values */
  formatValue?: (value: number) => string
  /** Additional class name for the tooltip */
  className?: string
}

const defaultFormatValue = (value: number): string => value.toLocaleString()

export function ChartTooltip({
  rowLabels = {},
  formatValue = defaultFormatValue,
  className,
}: ChartTooltipProps) {
  const { tooltipData, containerRef, margin } = useChart()

  if (!tooltipData || !containerRef.current) {
    return null
  }

  const { point, yPositions, x } = tooltipData

  // Build display rows from the data point
  const rows = Object.entries(yPositions).map(([key, y]) => ({
    label: rowLabels[key] || key,
    value: typeof point[key] === "number" ? (point[key] as number) : 0,
    y,
  }))

  // Position tooltip near the cursor, clamped to chart bounds
  const tooltipX = x + margin.left
  const tooltipY = margin.top

  return createPortal(
    <div
      className={cn(
        "pointer-events-none absolute z-50",
        "rounded-lg border border-border bg-popover px-3 py-2",
        "font-sans text-xs shadow-popover",
        className
      )}
      style={{
        left: tooltipX,
        top: tooltipY,
        transform: "translate(-50%, 0)",
      }}
    >
      {rows.map((row) => (
        <div key={row.label} className="flex items-center gap-2 whitespace-nowrap">
          <span className="text-muted-foreground">{row.label}</span>
          <span className="font-semibold tabular-nums text-foreground">
            {formatValue(row.value)}
          </span>
        </div>
      ))}
    </div>,
    containerRef.current
  )
}

ChartTooltip.displayName = "ChartTooltip"

export default ChartTooltip
