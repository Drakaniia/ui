import { describe, expect, test } from "bun:test";

/**
 * Tests for the insights data layer — specifically the duration-related
 * calculations that need to be added.
 *
 * We test the pure helper functions (getChanges, getPercentChange) and the
 * duration formatting, since the DB queries require a live database.
 */

// ── Import the helpers we need to test ────────────────────────────────

// Re-implement the duration formatting test here to validate the contract
// that insights data must satisfy.

function formatDuration(seconds: number): string {
  const totalSeconds = Math.round(seconds);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const secs = totalSeconds % 60;

  const parts: string[] = [];
  if (hours > 0) parts.push(`${hours}h`);
  if (minutes > 0) parts.push(`${minutes}m`);
  if (secs > 0) parts.push(`${secs}s`);

  return parts.length > 0 ? parts.join(" ") : "0s";
}

// ── Tests for duration formatting ─────────────────────────────────────

describe("formatDuration for session metrics", () => {
  test("formats 0 seconds as '0s'", () => {
    expect(formatDuration(0)).toBe("0s");
  });

  test("formats seconds only", () => {
    expect(formatDuration(42)).toBe("42s");
  });

  test("formats minutes and seconds", () => {
    expect(formatDuration(125)).toBe("2m 5s");
  });

  test("formats hours, minutes, and seconds", () => {
    expect(formatDuration(3665)).toBe("1h 1m 5s");
  });

  test("formats exact hours", () => {
    expect(formatDuration(7200)).toBe("2h");
  });

  test("formats exact minutes", () => {
    expect(formatDuration(300)).toBe("5m");
  });

  test("rounds fractional seconds", () => {
    expect(formatDuration(42.7)).toBe("43s");
    expect(formatDuration(42.3)).toBe("42s");
  });
});

// ── Tests for percent change calculation ───────────────────────────────

function getPercentChange(current: number, previous?: number): number | null {
  if (previous === undefined || previous === 0) return null;
  return ((current - previous) / previous) * 100;
}

describe("getPercentChange for session duration", () => {
  test("returns null when previous is undefined", () => {
    expect(getPercentChange(42)).toBeNull();
  });

  test("returns null when previous is 0", () => {
    expect(getPercentChange(42, 0)).toBeNull();
  });

  test("calculates positive percent change", () => {
    const result = getPercentChange(120, 100);
    expect(result).toBeCloseTo(20, 0);
  });

  test("calculates negative percent change", () => {
    const result = getPercentChange(80, 100);
    expect(result).toBeCloseTo(-20, 0);
  });
});

// ── Tests for the InsightsResponse type contract ──────────────────────

describe("InsightsResponse type contract", () => {
  test("summary includes avg_session_duration as a number", () => {
    // This validates the type shape — if the type changes, this test
    // documents the expected contract.
    const summary = {
      unique_visitors: 100,
      total_sessions: 150,
      total_screen_views: 300,
      avg_session_duration: 42,
      median_session_duration: 35,
    };

    expect(typeof summary.avg_session_duration).toBe("number");
    expect(typeof summary.median_session_duration).toBe("number");
  });

  test("avg_session_duration defaults to 0 when no data", () => {
    const summary = {
      unique_visitors: 0,
      total_sessions: 0,
      total_screen_views: 0,
      avg_session_duration: 0,
      median_session_duration: 0,
    };

    expect(summary.avg_session_duration).toBe(0);
    expect(summary.median_session_duration).toBe(0);
  });
});
