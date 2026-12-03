"use client";

import { Fragment, useMemo, type HTMLAttributes, type ReactNode } from "react";

import { cn } from "@/lib/utils";

import { useContributionGraph } from "./context";
import type { Activity } from "./types";
import { getMonthLabels } from "./utils";

export type ContributionGraphCalendarProps = Omit<
  HTMLAttributes<HTMLDivElement>,
  "children"
> & {
  hideMonthLabels?: boolean;
  className?: string;
  children: (props: {
    activity: Activity;
    dayIndex: number;
    weekIndex: number;
  }) => ReactNode;
};

export const ContributionGraphCalendar = ({
  title = "Contribution Graph",
  hideMonthLabels = false,
  className,
  children,
  ...props
}: ContributionGraphCalendarProps) => {
  const { weeks, width, height, blockSize, blockMargin, labels } =
    useContributionGraph();

  const monthLabels = useMemo(
    () => getMonthLabels(weeks, labels.months),
    [weeks, labels.months],
  );

  return (
    <div
      // Focusable so keyboard users can scroll it; the scrollbar is hidden.
      tabIndex={0}
      className={cn(
        "no-scrollbar max-w-full scroll-fade-x overflow-x-auto overflow-y-hidden",
        // RTL makes a narrow viewport open on the newest weeks, not the oldest.
        "[direction:rtl]",
        className,
      )}
      {...props}
    >
      <svg
        className="block overflow-visible [direction:ltr]"
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        width={width}
      >
        <title>{title}</title>
        {!hideMonthLabels && (
          <g
            data-slot="month-labels"
            className="fill-current selection:fill-selection-foreground"
          >
            {monthLabels.map(({ label, weekIndex }) => (
              <text
                dominantBaseline="hanging"
                key={weekIndex}
                x={(blockSize + blockMargin) * weekIndex}
              >
                {label}
              </text>
            ))}
          </g>
        )}
        {weeks.map((week, weekIndex) =>
          week.map((activity, dayIndex) => {
            if (!activity) {
              return null;
            }

            return (
              <Fragment key={`${weekIndex}-${dayIndex}`}>
                {children({ activity, dayIndex, weekIndex })}
              </Fragment>
            );
          }),
        )}
      </svg>
    </div>
  );
};
