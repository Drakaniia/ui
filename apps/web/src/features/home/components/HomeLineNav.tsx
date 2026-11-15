"use client";

import { useEffect, useState } from "react";

import { LineNav, type LineNavItem } from "@/components/line-nav";
import { DEFAULT_HREF, ITEMS, pickActiveHref } from "./home-line-nav";

/**
 * Scroll-spy LineNav pinned to the left edge of the viewport (desktop only).
 * The active item tracks the section currently in view; clicking smooth-scrolls
 * to it.
 */
export function HomeLineNav() {
  const [activeHref, setActiveHref] = useState<string>(DEFAULT_HREF);

  useEffect(() => {
    let frame = 0;

    const measure = () => {
      frame = 0;

      // Sections are resolved on every measurement rather than once on mount:
      // the ones behind a Suspense boundary (Insights, Contributions) only
      // exist once the server stream finishes, which can be after hydration.
      const sections = ITEMS.flatMap((item) => {
        const el = document.getElementById(item.href.slice(1));
        if (!el) return [];

        const rect = el.getBoundingClientRect();
        return [
          {
            href: item.href,
            top: rect.top,
            hasBox: rect.width > 0 || rect.height > 0,
          },
        ];
      });

      setActiveHref(
        pickActiveHref(sections, {
          viewportHeight: window.innerHeight,
          atBottom:
            window.innerHeight + window.scrollY >=
            document.documentElement.scrollHeight - 4,
        }),
      );
    };

    // One measurement per frame: scroll events can fire faster than layout.
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };

    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);

    // Content that arrives late (streamed Suspense boundaries, LazyRender
    // swapping a placeholder for the real markup) moves every section below it
    // without emitting a scroll event, so re-measure when the page resizes.
    const observer = new ResizeObserver(schedule);
    observer.observe(document.body);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      observer.disconnect();
    };
  }, []);

  const handleItemClick = (
    item: LineNavItem,
    event: React.MouseEvent<HTMLAnchorElement>,
  ) => {
    event.preventDefault();
    // scroll-margin-top on [id] keeps the sticky header clear.
    document
      .getElementById(item.href.slice(1))
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="fixed top-1/2 left-3 z-40 hidden -translate-y-1/2 lg:block 2xl:left-[max(0.75rem,calc((100vw-64rem)/2-13rem))]">
      <LineNav
        aria-label="Homepage sections"
        className="max-w-28 2xl:max-w-none"
        items={ITEMS}
        activeHref={activeHref}
        onItemClick={handleItemClick}
      />
    </div>
  );
}
