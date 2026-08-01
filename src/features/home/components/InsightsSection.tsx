import { Suspense } from "react"
import { format } from "date-fns"
import { cn } from "@/lib/utils"
import { LineChart, Line } from "@/components/charts/line-chart"
import { Grid } from "@/components/charts/grid"
import { ChartTooltip } from "@/components/charts/chart-tooltip"
import { getInsights } from "@/features/home/data/insights"
import { PanelTitleCopy } from "./PanelTitleCopy"

const ID = "insights"

// ── Metric sub-components ──────────────────────────────────────────────

function Metric({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="metric"
      className={cn(
        "flex flex-col gap-2 p-4",
        "max-sm:nth-[2n+1]:screen-line-bottom sm:nth-[3n+1]:screen-line-bottom",
        className
      )}
      {...props}
    />
  )
}

function MetricLabel({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <dt data-slot="metric-label" className={cn("text-sm leading-none text-muted-foreground", className)} {...props} />
  )
}

function MetricValue({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <dd data-slot="metric-value" className={cn("text-lg leading-none font-semibold tabular-nums", className)} {...props} />
  )
}

// ── Helpers ─────────────────────────────────────────────────────────────

function emptySeries() {
  const days = []
  const today = new Date()
  for (let i = 29; i >= 0; i--) {
    const d = new Date(today)
    d.setDate(d.getDate() - i)
    days.push({ date: d.toISOString().slice(0, 10), unique_visitors: 0, total_sessions: 0 })
  }
  return days
}

// ── Main Section ────────────────────────────────────────────────────────

export async function InsightsSection() {
  const data = await getInsights()

  const series = data?.series ?? emptySeries()
  const views = data?.summary.total_screen_views ?? 0
  const startDate = data?.startDate ?? new Date().toISOString().slice(0, 10)
  const endDate = data?.endDate ?? new Date().toISOString().slice(0, 10)

  return (
    <section
      id={ID}
      data-slot="panel"
      className="screen-line-top screen-line-bottom border-x border-edge"
    >
      <header data-slot="panel-header" className="screen-line-bottom px-4">
        <h2 data-slot="panel-title" className="group/panel-title text-3xl font-medium tracking-tight text-balance">
          <a href={`#${ID}`}>Insights</a>
          <sup className="top-[-0.75em] ml-1 text-sm font-medium tracking-normal text-muted-foreground">
            ({format(new Date(startDate), "dd.MM")} –{" "}
            {format(new Date(endDate), "dd.MM")})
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
            <MetricLabel>Unique visitors</MetricLabel>
            <MetricValue>{(data?.summary.unique_visitors ?? 0).toLocaleString()}</MetricValue>
          </Metric>
          <Metric>
            <MetricLabel>Sessions</MetricLabel>
            <MetricValue>{(data?.summary.total_sessions ?? 0).toLocaleString()}</MetricValue>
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

      <figure className="relative">
        <LineChart
          className={cn(
            "sm:aspect-3/1!",
            "[--chart-1:var(--color-zinc-900)] [--chart-2:var(--color-zinc-400)]",
            "dark:[--chart-1:var(--color-zinc-100)] dark:[--chart-2:var(--color-zinc-600)]"
          )}
          data={series}
          margin={{ top: 16, right: 32, bottom: 40, left: 32 }}
        >
          <Grid horizontal />
          <Line dataKey="total_sessions" stroke="var(--chart-2)" strokeWidth={2} />
          <Line dataKey="unique_visitors" stroke="var(--chart-1)" strokeWidth={2} />
          <ChartTooltip
            rowLabels={{ total_sessions: "Sessions", unique_visitors: "Unique Visitors" }}
          />
        </LineChart>
        <figcaption className="pointer-events-none absolute right-2 bottom-2 bg-background font-mono text-xs leading-none text-zinc-400 select-none sm:right-4 dark:text-zinc-700">
          FIG_002
        </figcaption>
      </figure>
    </section>
  )
}

// ── Skeleton Fallback ──────────────────────────────────────────────────

export function InsightsSectionFallback() {
  return (
    <section
      data-slot="panel"
      className="screen-line-top screen-line-bottom h-96 animate-pulse border-x border-edge"
    />
  )
}

// ── Suspense Wrapper ───────────────────────────────────────────────────

export function Insights() {
  return (
    <Suspense fallback={<InsightsSectionFallback />}>
      <InsightsSection />
    </Suspense>
  )
}
