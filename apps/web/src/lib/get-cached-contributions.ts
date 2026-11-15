import { unstable_cache } from "next/cache";

import type { Activity } from "@/components/contribution-graph";

type GitHubContributionsResponse = {
  contributions: Activity[];
};

const BASE_URL =
  process.env.GITHUB_CONTRIBUTIONS_API_URL ??
  "https://github-contributions-api.jogruber.de";

/** Bound the request so a slow upstream cannot stall the build. */
const TIMEOUT_MS = 2_000;

/**
 * Fetches the last year of GitHub activity for `username`.
 *
 * Rejects on any upstream failure — the caller decides how to degrade.
 *
 * The throw is deliberate and must stay inside the cache boundary:
 * `unstable_cache` only writes a result once its callback *resolves*, so a
 * rejection is never persisted. Returning `[]` from here instead would cache
 * "no activity" for the full revalidate window every time the upstream API
 * hiccups.
 */
export async function fetchContributions(
  username: string,
): Promise<Activity[]> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(`${BASE_URL}/v4/${username}?y=last`, {
      signal: controller.signal,
    });
    if (!res.ok) {
      throw new Error(`GitHub contributions API responded ${res.status}`);
    }
    const data = (await res.json()) as GitHubContributionsResponse;
    return data.contributions ?? [];
  } finally {
    clearTimeout(timer);
  }
}

const cachedFetchContributions = unstable_cache(
  fetchContributions,
  ["github-contributions"],
  { revalidate: 86400 }, // Cache for 1 day (86400 seconds)
);

/**
 * Cached, best-effort read of the GitHub activity graph for the home page.
 *
 * The home page is prerendered at build time, so an upstream failure must
 * degrade to an empty graph rather than abort the export. Degrading *here*,
 * outside the cached callback, keeps the failure out of the cache so the next
 * attempt retries instead of serving an empty graph all day.
 */
export async function getCachedContributions(
  username: string,
): Promise<Activity[]> {
  try {
    return await cachedFetchContributions(username);
  } catch {
    return [];
  }
}
