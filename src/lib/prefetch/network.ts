/**
 * Client-side, data-awareness helpers for the prefetcher.
 *
 * These are pure so they can be unit-tested without a DOM.
 */

export type NetworkConnectionLike = {
  saveData?: boolean;
  effectiveType?: string;
};

/**
 * Returns whether background image preloading is allowed for the given
 * connection. Route data prefetching is always allowed (RSC payloads are tiny);
 * only image preloads are gated on metered/slow connections (spec §5.4).
 */
export function shouldPrefetchImages(
  connection: NetworkConnectionLike | null | undefined,
): boolean {
  if (!connection) return true;
  if (connection.saveData) return false;
  if (
    connection.effectiveType === "slow-2g" ||
    connection.effectiveType === "2g"
  ) {
    return false;
  }
  return true;
}
