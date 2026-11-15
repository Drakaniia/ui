import { cn } from "@/lib/utils";

import type { Labels } from "./types";

export const DEFAULT_MONTH_LABELS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

export const DEFAULT_LABELS: Labels = {
  months: DEFAULT_MONTH_LABELS,
  weekdays: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
  totalCount: "{{count}} activities in {{year}}",
  legend: {
    less: "Less",
    more: "More",
  },
};

// Heatmap ramp — light mode warms from light grey through yellow orange to
// light red; dark mode keeps the previous monochrome scale (see tokens.css).
export const THEME = cn(
  'data-[level="0"]:fill-heatmap-0',
  'data-[level="1"]:fill-heatmap-1',
  'data-[level="2"]:fill-heatmap-2',
  'data-[level="3"]:fill-heatmap-3',
  'data-[level="4"]:fill-heatmap-4',
);
