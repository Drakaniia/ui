"use client";

import { useSyncExternalStore } from "react";

import { USER } from "@/lib/config";

const timeFormatter = new Intl.DateTimeFormat("en-US", {
  hour: "numeric",
  minute: "2-digit",
  hour12: true,
  timeZone: USER.timeZone,
});

function subscribe(callback: () => void): () => void {
  const id = window.setInterval(callback, 30_000);
  return () => window.clearInterval(id);
}

function getSnapshot(): string {
  return timeFormatter.format(new Date());
}

/**
 * Live local time for the user's timezone, ticking once a minute.
 * Uses useSyncExternalStore so hydration never mismatches.
 */
export function LocalTime() {
  const time = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);

  return <time>{time}</time>;
}
