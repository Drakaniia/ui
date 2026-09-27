import { describe, expect, test } from "bun:test";

import { DEFAULT_HREF, ITEMS, pickActiveHref } from "./home-line-nav";

/**
 * Tests for the home page scroll-spy.
 *
 * The bug these guard against: React streams late Suspense boundaries inside a
 * `display: none` container, so the Insights and Contributions sections report
 * an all-zero rect while they are still parked at the end of <body>. The
 * scroll-spy used to read `top <= threshold` for those, which is true (0 <=
 * anything), so the last streamed section won and the nav pointed at
 * Contributions instead of Intro on first paint.
 */

const VIEWPORT = 900;

function sections(
  tops: Record<string, number | null>,
  { streamed = [] as string[] } = {},
): { href: string; top: number; hasBox: boolean }[] {
  return ITEMS.flatMap((item) => {
    const id = item.href.slice(1);
    const top = tops[id];
    if (top === undefined) return [];
    return [{ href: item.href, top: top ?? 0, hasBox: !streamed.includes(id) }];
  });
}

describe("pickActiveHref", () => {
  test("activates the first section at the top of the page", () => {
    expect(
      pickActiveHref(
        sections({
          hero: 0,
          github: 700,
          "featured-apps": 1100,
          blog: 1600,
          stack: 2100,
          insights: 2500,
          contributions: 3000,
          contact: 3500,
        }),
        { viewportHeight: VIEWPORT, atBottom: false },
      ),
    ).toBe("#hero");
  });

  test("ignores sections that have not been streamed in yet", () => {
    // Insights and Contributions are still inside `display: none` streaming
    // containers, so they report top: 0 with no layout box.
    expect(
      pickActiveHref(
        sections(
          {
            hero: 0,
            github: 700,
            "featured-apps": 1100,
            blog: 1600,
            stack: 2100,
            insights: 0,
            contributions: 0,
            contact: 3500,
          },
          { streamed: ["insights", "contributions"] },
        ),
        { viewportHeight: VIEWPORT, atBottom: false },
      ),
    ).toBe("#hero");
  });

  test("activates a section once it reaches the upper third of the viewport", () => {
    expect(
      pickActiveHref(
        sections({
          hero: -1600,
          github: -900,
          "featured-apps": -200,
          blog: 500,
          stack: 1000,
          insights: 1400,
          contributions: 1900,
          contact: 2400,
        }),
        { viewportHeight: VIEWPORT, atBottom: false },
      ),
    ).toBe("#featured-apps");
  });

  test("activates the last section at the bottom of the page", () => {
    expect(
      pickActiveHref(
        sections({
          hero: -4000,
          github: -3300,
          "featured-apps": -2900,
          blog: -2500,
          stack: -2100,
          insights: -1700,
          contributions: -1200,
          contact: -600,
        }),
        { viewportHeight: VIEWPORT, atBottom: true },
      ),
    ).toBe("#contact");
  });

  test("falls back to the first section when nothing is measured yet", () => {
    expect(
      pickActiveHref([], { viewportHeight: VIEWPORT, atBottom: false }),
    ).toBe(DEFAULT_HREF);
  });

  test("does not activate a trailing section that is missing at the bottom", () => {
    // Contact renders nothing (data unavailable) while the page is at the
    // bottom: the last section that exists is Contributions.
    expect(
      pickActiveHref(
        sections({
          hero: -4000,
          github: -3300,
          "featured-apps": -2900,
          blog: -2500,
          stack: -2100,
          insights: -1700,
          contributions: -100,
        }),
        { viewportHeight: VIEWPORT, atBottom: true },
      ),
    ).toBe("#contributions");
  });
});
