"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/**
 * Records a site-wide page view without blocking rendering.
 *
 * Fires a fire-and-forget POST to /api/site-views after hydration and on
 * every client-side navigation (mirroring the old server component, which
 * re-ran on each render). The server-side insert (IP hash + per-day dedupe)
 * happens off the critical path, and this component no longer calls
 * headers() or Prisma, so routes can be statically prerendered.
 */
export function TrackPageView() {
  const pathname = usePathname();

  useEffect(() => {
    fetch("/api/site-views", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ path: pathname }),
      // Keep the request alive even if the page is being closed.
      keepalive: true,
    }).catch(() => {
      // Fire-and-forget: tracking must never break the page.
    });
  }, [pathname]);

  return null;
}
