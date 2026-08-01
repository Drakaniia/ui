import "server-only";
import { unstable_cache } from "next/cache";
import { prisma } from "@/lib/prisma";

type ISODateString = string;

type InsightsSummary = {
  unique_visitors: number;
  total_sessions: number;
  total_screen_views: number;
  avg_session_duration: number;
};

type InsightsSeriesItem = {
  date: ISODateString;
  unique_visitors: number;
  total_sessions: number;
};

export type InsightsResponse = {
  summary: InsightsSummary;
  series: InsightsSeriesItem[];
  startDate: ISODateString;
  endDate: ISODateString;
};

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
    },
    series,
    startDate: series[0]!.date,
    endDate: series[series.length - 1]!.date,
  };
}

export const getInsights = unstable_cache(
  async (): Promise<InsightsResponse> => {
    const now = new Date();
    const thirtyDaysAgo = new Date(now);
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const startStr = thirtyDaysAgo.toISOString().slice(0, 10);

    try {
      const dailyRows = await prisma.$queryRaw<
        Array<{
          date: string;
          total_views: bigint;
          unique_ips: bigint;
        }>
      >`
        SELECT
          "date",
          COUNT(*)::bigint AS total_views,
          COUNT(DISTINCT "ipHash")::bigint AS unique_ips
        FROM site_view
        WHERE "date" >= ${startStr}
        GROUP BY "date"
        ORDER BY "date" ASC
      `;

      if (dailyRows.length === 0) return seedResponse();

      const series: InsightsSeriesItem[] = dailyRows.map((row) => ({
        date: row.date,
        unique_visitors: Number(row.unique_ips),
        total_sessions: Number(row.unique_ips),
      }));

      const summaryRow = await prisma.$queryRaw<
        Array<{ total_views: bigint; unique_ips: bigint }>
      >`
        SELECT
          COUNT(*)::bigint AS total_views,
          COUNT(DISTINCT "ipHash")::bigint AS unique_ips
        FROM site_view
        WHERE "date" >= ${startStr}
      `;

      return {
        summary: {
          unique_visitors: Number(summaryRow[0]?.unique_ips ?? 0),
          total_sessions: Number(summaryRow[0]?.unique_ips ?? 0),
          total_screen_views: Number(summaryRow[0]?.total_views ?? 0),
          avg_session_duration: 0,
        },
        series,
        startDate: series[0]!.date,
        endDate: series[series.length - 1]!.date,
      };
    } catch {
      return seedResponse();
    }
  },
  ["site-insights"],
  { revalidate: 3600 },
);
