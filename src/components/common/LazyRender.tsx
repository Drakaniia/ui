"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/**
 * Renders `children` only once the element approaches the viewport.
 *
 * Used to keep heavy, below-the-fold markup (e.g. SVG graphs, charts) out of
 * the initial HTML document so it doesn't delay FCP/LCP. The server renders
 * the placeholder; the observer swaps in the real content on scroll. Falls
 * back to rendering children immediately if IntersectionObserver is
 * unavailable.
 */
export function LazyRender({
  children,
  placeholder,
  rootMargin = "200px 0px",
}: {
  children: ReactNode;
  placeholder: ReactNode;
  rootMargin?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    // Very old browsers: show content immediately. Deferred so the effect
    // body only subscribes (no synchronous setState inside the effect).
    if (typeof IntersectionObserver === "undefined") {
      const id = requestAnimationFrame(() => setInView(true));
      return () => cancelAnimationFrame(id);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setInView(true);
            observer.disconnect();
            break;
          }
        }
      },
      { rootMargin },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [rootMargin]);

  return <div ref={ref}>{inView ? children : placeholder}</div>;
}
