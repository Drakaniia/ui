"use client";

import { useEffect, useState } from "react";

import { LineNav, type LineNavItem } from "@/components/line-nav";

/** Home page sections, in document order. Must match section ids on the page. */
const ITEMS: LineNavItem[] = [
  { title: "Intro", href: "#hero" },
  { title: "GitHub", href: "#github" },
  { title: "Apps", href: "#featured-apps" },
  { title: "Blog", href: "#blog" },
  { title: "Stack", href: "#stack" },
  { title: "Insights", href: "#insights" },
  { title: "Contributions", href: "#contributions" },
  { title: "Contact", href: "#contact" },
];

/**
 * Scroll-spy LineNav pinned to the left edge of the viewport (desktop only).
 * The active item tracks the section currently in view; clicking smooth-scrolls
 * to it.
 */
const DEFAULT_HREF = ITEMS[0]?.href ?? "";

export function HomeLineNav() {
  const [activeHref, setActiveHref] = useState<string>(DEFAULT_HREF);

  useEffect(() => {
    const sections = ITEMS.map((item) => ({
      item,
      el: document.getElementById(item.href.slice(1)),
    })).filter(
      (s): s is { item: LineNavItem; el: HTMLElement } => s.el !== null,
    );

    const onScroll = () => {
      // A section is "active" once its top clears the upper third of the
      // viewport (below the sticky header). The last item wins when the page
      // is scrolled to the very bottom.
      const threshold = window.innerHeight * 0.35;
      let current = DEFAULT_HREF;

      for (const { item, el } of sections) {
        if (el.getBoundingClientRect().top <= threshold) {
          current = item.href;
        }
      }

      if (
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 4
      ) {
        current = ITEMS[ITEMS.length - 1]?.href ?? DEFAULT_HREF;
      }

      setActiveHref(current);
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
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
