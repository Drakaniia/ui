"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

/**
 * Tracks per-visit session duration and sends it to POST /api/session.
 *
 * - On mount: records the start time.
 * - On pathname change (SPA navigation): sends the elapsed duration for the
 *   current page, then resets the timer.
 * - On beforeunload: sends the elapsed duration before the page closes.
 *
 * All requests are fire-and-forget — tracking never blocks or breaks the page.
 */
export function SessionTracker() {
  const pathname = usePathname();
  const startRef = useRef<number>(0);
  const initializedRef = useRef(false);
  const prevPathRef = useRef<string>(pathname);

  // Initialize startRef on mount (impure function must not run during render)
  useEffect(() => {
    if (!initializedRef.current) {
      startRef.current = performance.now();
      initializedRef.current = true;
    }
  }, []);

  // Send duration and reset the timer
  const sendDuration = (path: string) => {
    const elapsed = Math.round((performance.now() - startRef.current) / 1000);

    // Don't send trivially short durations (< 1s)
    if (elapsed < 1) return;

    const payload = JSON.stringify({ path, duration: elapsed });

    // Prefer sendBeacon for reliability during page unload; fall back to
    // fetch with keepalive for SPA navigations where sendBeacon isn't needed.
    if (typeof navigator !== "undefined" && navigator.sendBeacon) {
      const blob = new Blob([payload], { type: "application/json" });
      navigator.sendBeacon("/api/session", blob);
    } else {
      fetch("/api/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: payload,
        keepalive: true,
      }).catch(() => {
        // Fire-and-forget
      });
    }

    // Reset timer for the next page
    startRef.current = performance.now();
  };

  // Send duration when pathname changes (SPA navigation)
  useEffect(() => {
    if (prevPathRef.current !== pathname) {
      sendDuration(prevPathRef.current);
      prevPathRef.current = pathname;
    }
  }, [pathname]);

  // Send duration on beforeunload
  useEffect(() => {
    const handleBeforeUnload = () => {
      sendDuration(window.location.pathname);
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
      // Send final duration on unmount (e.g. navigating away in SPA)
      sendDuration(prevPathRef.current);
    };
  }, []);

  return null;
}
