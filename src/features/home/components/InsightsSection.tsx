import { Suspense } from "react";
import { ArrowDownIcon, ArrowUpIcon } from "lucide-react";
import { LazyRender } from "@/components/common/LazyRender";
import FadeGrid from "@/components/common/FadeGrid";
import { cn, formatDate } from "@/lib/utils";
import { formatDuration } from "@/lib/date/duration";
import { getInsights } from "@/features/home/data/insights";
import { PanelTitleCopy } from "./PanelTitleCopy";
import { InsightsChart } from "./InsightsChart";

const ID = "insights";

// ── Metric sub-components ──────────────────────────────────────────────

function Metric({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="metric"
      className={cn(
        // `justify-between` keeps values aligned across a row when a label
        // wraps to two lines in a narrow column.
        "flex flex-col justify-between gap-2 p-4",
        "max-sm:nth-[2n+1]:screen-line-bottom sm:nth-[3n+1]:screen-line-bottom",
        className,
      )}
      {...props}
    />
  );
}

function MetricLabel({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <dt
      data-slot="metric-label"
      className={cn(
        "flex items-start justify-between gap-2 text-sm/4 text-muted-foreground",
        className,
      )}
      {...props}
    />
  );
}

function MetricValue({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <dd
      data-slot="metric-value"
      className={cn(
        "text-lg leading-none font-semibold tabular-nums",
        className,
      )}
      {...props}
    />
  );
}

/**
 * Every metric shown here is one where higher is better, so up maps to green.
 * The arrow carries the direction too, so the meaning survives without color.
 */
function MetricChange({ value }: { value: number | null }) {
  if (value === null) return null;

  const percent = Math.round(value * 10) / 10;
  const Icon = percent > 0 ? ArrowUpIcon : ArrowDownIcon;

  return (
    <span
      data-slot="metric-change"
      className={cn(
        "flex shrink-0 items-center text-xs/4 tabular-nums",
        // Shades differ per color scheme so each clears 4.5:1 on its background.
        percent > 0 && "text-green-700 dark:text-green-500",
        percent < 0 && "text-red-700 dark:text-red-400",
      )}
    >
      {percent !== 0 && (
        <>
          <Icon className="size-3" aria-hidden />
          <span className="sr-only">{percent > 0 ? "Up by " : "Down by "}</span>
        </>
      )}
      {Math.abs(percent).toFixed(1)}%
      <span className="sr-only"> compared to the previous period</span>
    </span>
  );
}

// ── Main Section ────────────────────────────────────────────────────────

export async function InsightsSection() {
  const data = await getInsights();

  return (
    <section
      id={ID}
      data-slot="panel"
      className="screen-line-top screen-line-bottom border-x border-edge"
    >
      <header
        data-slot="panel-header"
        className="screen-line-bottom relative px-4"
      >
        {/* Fade grid — matches the section titles above (Stack, Latest Blog, Featured Apps) */}
        <FadeGrid
          gridId="insights-grid"
          className="pointer-events-none text-muted-foreground/20"
        />
        <h2
          data-slot="panel-title"
          className="group/panel-title relative text-3xl font-medium tracking-tight text-balance"
        >
          <a href={`#${ID}`}>Insights</a>
          <sup className="top-[-0.75em] ml-1 text-sm font-medium tracking-normal text-muted-foreground">
            ({formatDate(data.startDate, "dd.MM")} –{" "}
            {formatDate(data.endDate, "dd.MM")})
          </sup>
          <PanelTitleCopy id={ID} />
        </h2>
      </header>

      <div className="relative">
        <div className="pointer-events-none absolute inset-0 -z-1 grid grid-cols-2 md:grid-cols-4">
          <div className="border-r border-edge" />
          <div className="border-r border-edge max-md:hidden" />
          <div className="border-r border-edge max-md:hidden" />
        </div>
        <dl className="grid grid-cols-2 md:grid-cols-4">
          <Metric>
            <MetricLabel>
              Unique visitors
              <MetricChange value={data.changes.unique_visitors} />
            </MetricLabel>
            <MetricValue>
              {data.summary.unique_visitors.toLocaleString()}
            </MetricValue>
          </Metric>
          <Metric>
            <MetricLabel>
              Sessions
              <MetricChange value={data.changes.total_sessions} />
            </MetricLabel>
            <MetricValue>
              {data.summary.total_sessions.toLocaleString()}
            </MetricValue>
          </Metric>
          <Metric>
            <MetricLabel>
              Views
              <MetricChange value={data.changes.total_screen_views} />
            </MetricLabel>
            <MetricValue>
              {data.summary.total_screen_views.toLocaleString()}
            </MetricValue>
          </Metric>
          <Metric>
            <MetricLabel>
              Session duration
              <MetricChange value={data.changes.avg_session_duration} />
            </MetricLabel>
            <MetricValue>
              {formatDuration(data.summary.avg_session_duration)}
            </MetricValue>
          </Metric>
        </dl>
      </div>

      <figure>
        {data.series.length > 0 ? (
          <LazyRender placeholder={<ChartFallback />}>
            <InsightsChart series={data.series} />
          </LazyRender>
        ) : (
          <div className="grid aspect-2/1 w-full place-content-center sm:aspect-3/1">
            <p className="text-muted-foreground">No insights available.</p>
          </div>
        )}
        <figcaption className="screen-line-top px-4 py-3 text-center text-sm text-balance">
          <span className="mr-2 tracking-wide text-muted-foreground/80">
            Fig. 3.
          </span>
          Daily unique visitors and sessions.
        </figcaption>
      </figure>
    </section>
  );
}

// ── Skeleton Fallback ──────────────────────────────────────────────────

function ChartFallback() {
  return (
    <div
      aria-hidden="true"
      className="sm:aspect-3/1! w-full animate-pulse bg-muted/40"
    />
  );
}

export function InsightsSectionFallback() {
  return (
    <section
      data-slot="panel"
      className="screen-line-top screen-line-bottom h-96 animate-pulse border-x border-edge"
    />
  );
}

// ── Suspense Wrapper ───────────────────────────────────────────────────

export function Insights() {
  return (
    <Suspense fallback={<InsightsSectionFallback />}>
      <InsightsSection />
    </Suspense>
  );
}
