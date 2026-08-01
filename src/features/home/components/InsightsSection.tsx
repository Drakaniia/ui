import { Suspense } from "react";
import { LazyRender } from "@/components/common/LazyRender";
import FadeGrid from "@/components/common/FadeGrid";
import { cn } from "@/lib/utils";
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
        "flex flex-col gap-2 p-4",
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
      className={cn("text-sm leading-none text-muted-foreground", className)}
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

// ── Main Section ────────────────────────────────────────────────────────

export async function InsightsSection() {
  const data = await getInsights();

  const series = data.series;
  const views = data.summary.total_screen_views;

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
            <MetricLabel>Unique visitors</MetricLabel>
            <MetricValue>
              {data.summary.unique_visitors.toLocaleString()}
            </MetricValue>
          </Metric>
          <Metric>
            <MetricLabel>Sessions</MetricLabel>
            <MetricValue>
              {data.summary.total_sessions.toLocaleString()}
            </MetricValue>
          </Metric>
          <Metric>
            <MetricLabel>Views</MetricLabel>
            <MetricValue>{views.toLocaleString()}</MetricValue>
          </Metric>
          <Metric>
            <MetricLabel>Avg. views/day</MetricLabel>
            <MetricValue>{Math.round(views / 30).toLocaleString()}</MetricValue>
          </Metric>
        </dl>
      </div>

      <LazyRender placeholder={<ChartFallback />}>
        <InsightsChart series={series} />
      </LazyRender>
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
