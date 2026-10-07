"use server";

import { cache } from "react";

interface GitHubRepoResponse {
  stargazers_count: number;
}

// One hour in seconds
const ONE_HOUR = 60 * 60;

// Common README file names tried in order. raw.githubusercontent.com serves
// files case-sensitively, so we probe these variants to be safe.
const README_FILE_NAMES = [
  "README.md",
  "Readme.md",
  "readme.md",
  "README.rst",
  "README",
];

/**
 * Fetches the root README.md for a GitHub repo via raw.githubusercontent.com.
 * Uses the raw CDN (not the rate-limited api.github.com endpoint) so READMEs
 * keep loading even without a GITHUB_API_TOKEN. Returns raw markdown text, or
 * null if the repo has no README.
 */
const fetchGitHubReadme = cache(
  async (owner: string, repo: string): Promise<string | null> => {
    for (const fileName of README_FILE_NAMES) {
      const url = `https://raw.githubusercontent.com/${owner}/${repo}/HEAD/${fileName}`;

      const response = await fetch(url, {
        next: { revalidate: ONE_HOUR },
      });

      if (response.ok) {
        return response.text();
      }
    }

    if (process.env.NODE_ENV === "development") {
      console.error(
        `GitHub README not found for ${owner}/${repo} (tried ${README_FILE_NAMES.join(", ")})`,
      );
    }
    return null; // e.g. 404 when the repo has no README
  },
);

/**
 * Returns the root README markdown for a repo, or null on any failure
 * (missing repo, no README, rate limits, network errors).
 */
export async function getRepoReadme(owner: string, repo: string) {
  if (!repo || !owner) return null;

  try {
    return await fetchGitHubReadme(owner, repo);
  } catch (error) {
    if (process.env.NODE_ENV === "development") {
      console.error(
        "Failed to fetch GitHub README:",
        error instanceof Error ? error.message : error,
      );
    }
    return null; // Gracefully hide the section instead of crashing the page
  }
}

const fetchGitHubStars = cache(
  async (owner: string, repo: string): Promise<number> => {
    const url = `https://api.github.com/repos/${owner}/${repo}`;

    const token = process.env.GITHUB_API_TOKEN?.trim();

    const buildHeaders = (withToken: boolean): HeadersInit => {
      const headers: Record<string, string> = {
        Accept: "application/vnd.github.v3+json",
        // GitHub requires a User-Agent; some runtimes/proxies drop the
        // default one, surfacing as a 403 that looks like rate limiting.
        "User-Agent": "Portfolio-Web",
      };
      if (withToken && token) {
        headers.Authorization = `Bearer ${token}`;
      }
      return headers;
    };

    const fetchOpts = (withToken: boolean) =>
      ({
        headers: buildHeaders(withToken),
        next: { revalidate: ONE_HOUR },
      }) as RequestInit & { next: { revalidate: number } };

    let response = await fetch(url, fetchOpts(true));

    // An expired/revoked (or rate-limited) token must not pin every card to
    // 0 when the public endpoint would succeed — retry once without it.
    // ponytail: single retry, no queue/backoff until rate limits are observed
    if ((response.status === 401 || response.status === 403) && token) {
      response = await fetch(url, fetchOpts(false));
    }

    if (!response.ok) {
      const errorText = await response.text();
      if (process.env.NODE_ENV === "development") {
        console.error(
          `GitHub API Error ${response.status} for ${owner}/${repo} (reset: ${response.headers.get("x-ratelimit-reset") ?? "n/a"}):`,
          errorText,
        );
      }
      throw new Error(
        `GitHub API request failed with status ${response.status}`,
      );
    }

    const data: GitHubRepoResponse = await response.json();
    return data.stargazers_count ?? 0;
  },
);

export async function getGitHubStars(owner: string, repo: string) {
  if (!repo || !owner) {
    throw new Error("Owner and Repository are required");
  }

  try {
    const stars = await fetchGitHubStars(owner, repo);
    return { stars };
  } catch (error) {
    const errorMessage =
      error instanceof Error ? error.message : "Unknown error";
    if (process.env.NODE_ENV === "development") {
      console.error(errorMessage);
    }
    return { stars: 0 }; // Return 0 on error to avoid crashing UI
  }
}
