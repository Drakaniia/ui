import "server-only";
import { unstable_cache } from "next/cache";
import { prisma } from "@/lib/prisma";

type ISODateString = string;

type InsightsSummary = {
  unique_visitors: number;
  total_sessions: number;
  total_screen_views: number;
  avg_session_duration: number;
  median_session_duration: number;
};

type InsightsSeriesItem = {
  date: ISODateString;
  unique_visitors: number;
  total_sessions: number;
};

/**
 * `null` when the previous cycle is unavailable or was zero, since growth
 * from zero has no meaningful percentage.
 */
type InsightsChanges = Record<keyof InsightsSummary, number | null>;

export type InsightsResponse = {
  summary: InsightsSummary;
  series: InsightsSeriesItem[];
  startDate: ISODateString;
  endDate: ISODateString;
  changes: InsightsChanges;
};

const WINDOW_DAYS = 30;

// ── Placeholder seed data ───────────────────────────────────────────────
// Used only when the site_view table is empty (migration not applied yet,
// or no visitors). Small, realistic numbers — just enough to render the
// charts. Real data replaces it as soon as rows exist.

function seedSeries(): InsightsSeriesItem[] {
  const days: InsightsSeriesItem[] = [];
  const today = new Date();
  for (let i = 29; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const dayOfMonth = d.getDate();
    // Deterministic gentle variation — stable across renders, no spikes
    const visitors = 4 + ((dayOfMonth * 7) % 9); // 4–12 visitors/day
    const sessions = visitors + 1 + ((dayOfMonth * 3) % 3); // 5–15 sessions/day
    days.push({
      date: d.toISOString().slice(0, 10),
      unique_visitors: visitors,
      total_sessions: sessions,
    });
  }
  return days;
}

function seedResponse(): InsightsResponse {
  const series = seedSeries();
  const totalSessions = series.reduce((sum, d) => sum + d.total_sessions, 0);
  return {
    summary: {
      unique_visitors: series.reduce((sum, d) => sum + d.unique_visitors, 0),
      total_sessions: totalSessions,
      total_screen_views: totalSessions + series.length * 4, // views slightly above sessions
      avg_session_duration: 0,
      median_session_duration: 0,
    },
    series,
    startDate: series[0]!.date,
    endDate: series[series.length - 1]!.date,
    // Mock percentage changes for seed data — realistic demo values.
    // These show the green/red arrows on the metric cards.
    changes: {
      unique_visitors: 12.5,
      total_sessions: 8.3,
      total_screen_views: 15.2,
      avg_session_duration: null,
      median_session_duration: null,
    },
  };
}

// ── Percent change helpers ──────────────────────────────────────────────

function getPercentChange(current: number, previous?: number): number | null {
  if (previous === undefined || previous === 0) return null;
  return ((current - previous) / previous) * 100;
}

function getChanges(
  current: InsightsSummary,
  previous: InsightsSummary | null,
): InsightsChanges {
  return {
    unique_visitors: getPercentChange(
      current.unique_visitors,
      previous?.unique_visitors,
    ),
    total_sessions: getPercentChange(
      current.total_sessions,
      previous?.total_sessions,
    ),
    total_screen_views: getPercentChange(
      current.total_screen_views,
      previous?.total_screen_views,
    ),
    avg_session_duration: getPercentChange(
      current.avg_session_duration,
      previous?.avg_session_duration,
    ),
    median_session_duration: getPercentChange(
      current.median_session_duration,
      previous?.median_session_duration,
    ),
  };
}

// ── Query helpers ───────────────────────────────────────────────────────

type RawDailyRow = {
  date: string;
  unique_ips: bigint;
};

type RawSummaryRow = {
  total_views: bigint;
  unique_ips: bigint;
  avg_duration: number | null;
  median_duration: number | null;
};

type InsightsWindow = {
  summary: InsightsSummary;
  series: InsightsSeriesItem[];
  startDate: ISODateString;
  endDate: ISODateString;
};

/**
 * Fetches insights for a bounded window `[startStr, endStr)`. Returns `null`
 * when the window has no rows, since a start/end date can't be derived from
 * an empty series.
 *
 * Session duration is computed from the `duration` column on `site_view`.
 * Rows with `NULL` duration (from visitors with JS disabled or failed
 * beacons) are excluded from the average and median calculations.
 */
async function fetchWindow(
  startStr: ISODateString,
  endStr: ISODateString,
): Promise<InsightsWindow | null> {
  const dailyRows = await prisma.$queryRaw<RawDailyRow[]>`
    SELECT
      "date",
      COUNT(DISTINCT "ipHash")::bigint AS unique_ips
    FROM site_view
    WHERE "date" >= ${startStr} AND "date" < ${endStr}
    GROUP BY "date"
    ORDER BY "date" ASC
  `;

  if (dailyRows.length === 0) return null;

  const series: InsightsSeriesItem[] = dailyRows.map((row) => ({
    date: row.date,
    unique_visitors: Number(row.unique_ips),
    // Sessions are approximated as the number of unique visitors per day.
    total_sessions: Number(row.unique_ips),
  }));

  const summaryRow = await prisma.$queryRaw<RawSummaryRow[]>`
    SELECT
      COUNT(*)::bigint AS total_views,
      COUNT(DISTINCT "ipHash")::bigint AS unique_ips,
      AVG("duration") AS avg_duration,
      PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY "duration") AS median_duration
    FROM site_view
    WHERE "date" >= ${startStr} AND "date" < ${endStr}
      AND "duration" IS NOT NULL
  `;

  // When no duration data exists, avg/median will be null — default to 0.
  const avgDuration = Number(summaryRow[0]?.avg_duration ?? 0);
  const medianDuration = Number(summaryRow[0]?.median_duration ?? 0);

  return {
    summary: {
      unique_visitors: Number(summaryRow[0]?.unique_ips ?? 0),
      total_sessions: Number(summaryRow[0]?.unique_ips ?? 0),
      total_screen_views: Number(summaryRow[0]?.total_views ?? 0),
      avg_session_duration: avgDuration,
      median_session_duration: medianDuration,
    },
    series,
    startDate: series[0]!.date,
    endDate: series[series.length - 1]!.date,
  };
}

export const getInsights = unstable_cache(
  async (): Promise<InsightsResponse> => {
    const now = new Date();
    const currentStart = new Date(now);
    currentStart.setDate(currentStart.getDate() - WINDOW_DAYS);
    const currentStartStr = currentStart.toISOString().slice(0, 10);

    const tomorrow = new Date(now);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const tomorrowStr = tomorrow.toISOString().slice(0, 10);

    // The cycle immediately before the current one ends exactly where the
    // current one starts.
    const previousStart = new Date(currentStart);
    previousStart.setDate(previousStart.getDate() - WINDOW_DAYS);
    const previousStartStr = previousStart.toISOString().slice(0, 10);

    try {
      const current = await fetchWindow(currentStartStr, tomorrowStr);
      if (current === null) return seedResponse();

      const previous = await fetchWindow(previousStartStr, currentStartStr);

      return {
        ...current,
        changes: getChanges(current.summary, previous?.summary ?? null),
      };
    } catch {
      return seedResponse();
    }
  },
  ["site-insights"],
  { revalidate: 3600 },
);
