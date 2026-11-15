/**
 * Consent management for third-party analytics (Google Analytics).
 *
 * Stores the visitor's choice in localStorage and exposes a tiny
 * subscribe/read API so components can react to changes without a full
 * state library. SSR-safe: on the server there is no storage, so the
 * status is always `null` until hydration.
 */

export type ConsentStatus = "granted" | "denied" | null;

const STORAGE_KEY = "consent:analytics";

// Matches the GA measurement id loaded by the consent-gated scripts.
export const GA_MEASUREMENT_ID = "G-9FGZ2QWHX7";

const listeners = new Set<() => void>();

let cached: ConsentStatus | undefined;

function readStoredStatus(): ConsentStatus {
  if (typeof window === "undefined") return null;

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw === "granted" ? "granted" : raw === "denied" ? "denied" : null;
  } catch {
    return null;
  }
}

/** Returns the visitor's current consent status (null = no choice yet). */
export function getConsentStatus(): ConsentStatus {
  if (cached === undefined) {
    cached = readStoredStatus();
  }
  return cached ?? null;
}

/** Subscribes to consent changes. Returns an unsubscribe function. */
export function subscribeConsent(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/**
 * Persists the visitor's choice and notifies subscribers.
 *
 * When consent is withdrawn, sets gtag's `ga-disable` flag so any
 * already-loaded analytics snippet stops collecting immediately.
 */
export function setConsentStatus(status: "granted" | "denied"): void {
  if (typeof window === "undefined") return;

  try {
    window.localStorage.setItem(STORAGE_KEY, status);
  } catch {
    // Storage unavailable (private mode / blocked) — keep the in-memory choice.
  }

  cached = status;

  try {
    // Keep the gtag flag in sync with the current choice so a stale flag
    // from a previous decline can't suppress collection after a re-accept.
    (window as unknown as Record<string, unknown>)[
      `ga-disable-${GA_MEASUREMENT_ID}`
    ] = status === "denied";
  } catch {
    // noop
  }

  for (const listener of listeners) {
    listener();
  }
}
