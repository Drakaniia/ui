"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";

function RouteProgressBarInner() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [status, setStatus] = useState<"idle" | "loading" | "done">("idle");
  const [progress, setProgress] = useState(0);
  const statusRef = useRef<"idle" | "loading" | "done">("idle");
  const trickleRef = useRef<number | null>(null);
  const finishRef = useRef<number | null>(null);
  const safetyRef = useRef<number | null>(null);

  const clearTimers = () => {
    if (trickleRef.current !== null) {
      window.clearInterval(trickleRef.current);
      trickleRef.current = null;
    }
    if (finishRef.current !== null) {
      window.clearTimeout(finishRef.current);
      finishRef.current = null;
    }
    if (safetyRef.current !== null) {
      window.clearTimeout(safetyRef.current);
      safetyRef.current = null;
    }
  };

  // Complete the bar whenever the route changes.
  useEffect(() => {
    if (statusRef.current !== "loading") return;
    clearTimers();
    statusRef.current = "done";
    finishRef.current = window.setTimeout(() => {
      statusRef.current = "idle";
      setStatus("idle");
      setProgress(0);
    }, 220);
    queueMicrotask(() => {
      setStatus("done");
      setProgress(100);
    });
  }, [pathname, searchParams]);

  // Start the bar on internal link clicks.
  useEffect(() => {
    const start = () => {
      clearTimers();
      statusRef.current = "loading";
      setStatus("loading");
      setProgress(18);

      trickleRef.current = window.setInterval(() => {
        setProgress((prev) => {
          if (prev >= 88) return prev;
          const step = prev < 50 ? 10 : prev < 75 ? 5 : 2;
          return Math.min(88, prev + step);
        });
      }, 200);

      safetyRef.current = window.setTimeout(() => {
        clearTimers();
        statusRef.current = "idle";
        setStatus("idle");
        setProgress(0);
      }, 12000);
    };

    const onClick = (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      const target = event.target;
      if (!(target instanceof Element)) return;
      const anchor = target.closest("a[href]");
      if (!(anchor instanceof HTMLAnchorElement)) return;
      if (anchor.hasAttribute("download")) return;
      if (anchor.target && anchor.target !== "_self") return;

      const rawHref = anchor.getAttribute("href");
      if (!rawHref || rawHref.startsWith("#")) return;

      let nextUrl: URL;
      try {
        nextUrl = new URL(anchor.href, window.location.href);
      } catch {
        return;
      }

      if (nextUrl.origin !== window.location.origin) return;
      if (
        nextUrl.pathname === window.location.pathname &&
        nextUrl.search === window.location.search
      ) {
        return;
      }

      start();
    };

    document.addEventListener("click", onClick);
    return () => {
      document.removeEventListener("click", onClick);
      clearTimers();
    };
  }, []);

  if (status === "idle") return null;

  return (
    <div
      data-cv-print-hide=""
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-[110] h-0.5 overflow-hidden"
    >
      <div
        className="h-full origin-left bg-brand-red shadow-[0_0_8px_var(--color-brand-red)] transition-[transform,opacity] duration-200 ease-out motion-reduce:transition-none"
        style={{
          transform: `scaleX(${progress / 100})`,
          opacity: status === "done" ? 0 : 1,
        }}
      />
    </div>
  );
}

export default function RouteProgressBar() {
  return (
    <Suspense fallback={null}>
      <RouteProgressBarInner />
    </Suspense>
  );
}
