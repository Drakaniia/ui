"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { prefetchManifest } from "@/generated/prefetch-manifest";
import {
  shouldPrefetchImages,
  type NetworkConnectionLike,
} from "@/lib/prefetch/network";

/**
 * After the first page settles (window `load` + `requestIdleCallback`), this
 * prefetches every route's RSC payload in priority order, then preloads the
 * manifest images with a low concurrency cap so the background work never janks
 * the active page (spec §5.2–5.5).
 */

const ROUTE_STAGGER_MS = 100;
const IMAGE_CONCURRENCY = 4;
const IDLE_FALLBACK_MS = 2_000;
const PRELOAD_TIMEOUT_MS = 30_000;

type NetworkConnection = NetworkConnectionLike & {
  addEventListener?: (type: "change", listener: () => void) => void;
  removeEventListener?: (type: "change", listener: () => void) => void;
};

function getConnection(): NetworkConnection | undefined {
  const withConnection = navigator as Navigator & {
    connection?: NetworkConnection;
  };
  return withConnection.connection;
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function scheduleWhenIdle(callback: () => void): void {
  if ("requestIdleCallback" in window) {
    window.requestIdleCallback(() => callback(), { timeout: IDLE_FALLBACK_MS });
  } else {
    // Browsers without requestIdleCallback (the `in` check narrows `window` to
    // `never` here, so use the global timer directly).
    setTimeout(callback, IDLE_FALLBACK_MS);
  }
}

/** Waits until the tab is visible again (or the run is cancelled). */
function waitUntilVisible(isCancelled: () => boolean): Promise<void> {
  return new Promise((resolve) => {
    if (isCancelled() || document.visibilityState === "visible") {
      resolve();
      return;
    }
    const onVisible = () => {
      document.removeEventListener("visibilitychange", onVisible);
      resolve();
    };
    document.addEventListener("visibilitychange", onVisible);
  });
}

/** Preloads one image via a `<link rel="preload">` so `next/image` cache-hits. */
function preloadImage(url: string): Promise<void> {
  return new Promise((resolve) => {
    let settled = false;
    const timer = window.setTimeout(finish, PRELOAD_TIMEOUT_MS);
    function finish() {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      resolve();
    }
    const link = document.createElement("link");
    link.rel = "preload";
    link.as = "image";
    link.href = url;
    link.onload = finish;
    link.onerror = finish;
    document.head.appendChild(link);
  });
}

async function preloadImages(urls: string[]): Promise<void> {
  let cursor = 0;
  const worker = async (): Promise<void> => {
    let url = urls[cursor];
    cursor += 1;
    while (url !== undefined) {
      await preloadImage(url);
      url = urls[cursor];
      cursor += 1;
    }
  };
  await Promise.all(
    Array.from({ length: Math.min(IMAGE_CONCURRENCY, urls.length) }, worker),
  );
}

export function PagePrefetcher() {
  const router = useRouter();
  const pathname = usePathname();
  const pathnameRef = useRef(pathname);
  const startedRef = useRef(false);
  const cancelledRef = useRef(false);
  const prefetchedRoutesRef = useRef<Set<string>>(new Set());
  const imagesPreloadedRef = useRef(false);

  // Keep the latest pathname available to the long-running prefetch loop
  // without re-running it on every navigation.
  useEffect(() => {
    pathnameRef.current = pathname;
  }, [pathname]);

  useEffect(() => {
    // A (re)mount starts a fresh run — important under React StrictMode, where
    // the dev double-invoke would otherwise leave `startedRef` stuck at `true`.
    cancelledRef.current = false;
    startedRef.current = false;

    const prefetchRoutes = async () => {
      for (const entry of prefetchManifest) {
        if (cancelledRef.current) return;
        if (document.visibilityState !== "visible") {
          await waitUntilVisible(() => cancelledRef.current);
        }
        if (cancelledRef.current) return;
        if (entry.path === pathnameRef.current) continue;
        if (prefetchedRoutesRef.current.has(entry.path)) continue;
        prefetchedRoutesRef.current.add(entry.path);
        router.prefetch(entry.path);
        // Give the router a beat so background fetches stay gentle.
        await sleep(ROUTE_STAGGER_MS);
      }
    };

    const preloadImagesIfAllowed = async () => {
      if (imagesPreloadedRef.current) return;
      if (!shouldPrefetchImages(getConnection())) return;
      imagesPreloadedRef.current = true;
      const seen = new Set<string>();
      const urls: string[] = [];
      for (const entry of prefetchManifest) {
        for (const image of entry.images) {
          if (seen.has(image)) continue;
          seen.add(image);
          urls.push(image);
        }
      }
      await preloadImages(urls);
    };

    const start = () => {
      if (cancelledRef.current || startedRef.current) return;
      startedRef.current = true;
      void (async () => {
        await prefetchRoutes();
        await preloadImagesIfAllowed();
      })();
    };

    const startWhenIdle = () => scheduleWhenIdle(start);

    if (document.readyState === "complete") {
      startWhenIdle();
    } else {
      window.addEventListener("load", startWhenIdle, { once: true });
    }

    // Resume image preloading if a metered connection improves mid-session.
    const connection = getConnection();
    const onConnectionChange = () => {
      if (cancelledRef.current) return;
      void preloadImagesIfAllowed();
    };
    connection?.addEventListener?.("change", onConnectionChange);

    // Re-check on visibility so a backgrounded tab resumes its work.
    const onVisible = () => {
      if (document.visibilityState === "visible") startWhenIdle();
    };
    document.addEventListener("visibilitychange", onVisible);

    return () => {
      cancelledRef.current = true;
      window.removeEventListener("load", startWhenIdle);
      document.removeEventListener("visibilitychange", onVisible);
      connection?.removeEventListener?.("change", onConnectionChange);
    };
  }, [router]);

  return null;
}
