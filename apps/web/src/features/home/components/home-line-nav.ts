import type { LineNavItem } from "@/components/line-nav";

/** Home page sections, in document order. Must match section ids on the page. */
export const ITEMS: LineNavItem[] = [
  { title: "Intro", href: "#hero" },
  { title: "GitHub", href: "#github" },
  { title: "Apps", href: "#featured-apps" },
  { title: "Blog", href: "#blog" },
  { title: "Stack", href: "#stack" },
  { title: "Insights", href: "#insights" },
  { title: "Contributions", href: "#contributions" },
  { title: "Contact", href: "#contact" },
];

/** Href used before anything has been measured. */
export const DEFAULT_HREF = ITEMS[0]?.href ?? "";

/** A section's position relative to the top of the viewport. */
export type ScrollSpySection = {
  href: string;
  /** Distance from the top of the viewport, in CSS pixels. */
  top: number;
  /**
   * Whether the element currently has a layout box. Server components behind a
   * Suspense boundary arrive in a `display: none` streaming container, so they
   * report an all-zero rect until React moves them into place.
   */
  hasBox: boolean;
};

/**
 * Picks the active item: the last section whose top has cleared the upper third
 * of the viewport (which keeps it clear of the sticky header). Sections without
 * a layout box are skipped so they cannot be mistaken for sections at the top
 * of the page.
 */
export function pickActiveHref(
  sections: ScrollSpySection[],
  options: { viewportHeight: number; atBottom: boolean },
): string {
  const threshold = options.viewportHeight * 0.35;

  let current = DEFAULT_HREF;
  let lastHref: string | null = null;

  for (const section of sections) {
    if (!section.hasBox) continue;
    lastHref = section.href;
    if (section.top <= threshold) current = section.href;
  }

  // The last item wins when the page is scrolled to the very bottom, but only
  // if it is actually on the page.
  if (options.atBottom && lastHref) return lastHref;

  return current;
}
