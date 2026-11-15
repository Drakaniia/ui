import "server-only";
import { unstable_cache } from "next/cache";

import { CONTRIBUTION_SUMMARIES, type Contribution } from "./contributions";

type GitHubIssueItem = {
  number: number;
  title: string;
  html_url: string;
  repository_url: string;
  pull_request: { merged_at: string | null } | null;
  body: string | null;
};

type GitHubSearchResponse = {
  items?: GitHubIssueItem[];
};

const SEARCH_QUERY =
  "https://api.github.com/search/issues?q=is:pr+author:Drakaniia+repo:generalaction/emdash+is:merged&sort=created&order=desc&per_page=50";

/** Extracts the conventional-commit type prefix, e.g. `fix(...)` → `fix`. */
function deriveType(title: string): string | undefined {
  const match = title.match(/^([a-z]+)(?:\(.+\))?:/);
  return match?.[1];
}

/**
 * Strips markdown from a PR body and truncates it to a readable excerpt.
 * Returns an empty string when there is nothing meaningful to show.
 */
function truncateDescription(markdown: string | null, max = 320): string {
  if (!markdown) return "";

  const plain = markdown
    // Remove fenced code blocks and <details> checklists outright.
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/<details>[\s\S]*?<\/details>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    // Turn links/images into their text (or nothing).
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    // Drop markdown emphasis, headings, and list markers.
    .replace(/^(#{1,6})\s+/gm, "")
    .replace(/^\s*([-*+]|\d+\.)\s+/gm, "")
    .replace(/\*\*([^*]*)\*\*/g, "$1")
    .replace(/\*([^*]*)\*/g, "$1")
    .replace(/`([^`]*)`/g, "$1")
    // Collapse whitespace into single spaces.
    .replace(/\s+/g, " ")
    .trim();

  if (plain.length <= max) return plain;

  const cut = plain.slice(0, max);
  const lastSpace = cut.lastIndexOf(" ");
  return `${cut.slice(0, lastSpace > 0 ? lastSpace : max).trim()}…`;
}

/**
 * Fetches the author's merged pull requests via the GitHub Search API.
 *
 * Uses `GITHUB_TOKEN` when present (higher rate limits); otherwise falls back
 * to an unauthenticated request. Any failure or empty result returns `[]` so
 * the caller can hide the section instead of breaking the page.
 */
export const getContributions = unstable_cache(
  async (): Promise<Contribution[]> => {
    try {
      const headers: Record<string, string> = {
        Accept: "application/vnd.github+json",
      };
      if (process.env.GITHUB_TOKEN) {
        headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
      }

      const res = await fetch(SEARCH_QUERY, { headers });
      if (!res.ok) return [];

      const data = (await res.json()) as GitHubSearchResponse;
      const contributions: Contribution[] = (data.items ?? [])
        .map((item) => {
          const repo = item.repository_url.replace(
            "https://api.github.com/repos/",
            "",
          );
          return {
            repo,
            number: item.number,
            title: item.title,
            type: deriveType(item.title),
            mergedAt: item.pull_request?.merged_at ?? "",
            // Prefer the real PR body (truncated); fall back to the
            // hand-written one-liner for PRs with no body.
            description:
              truncateDescription(item.body) ||
              CONTRIBUTION_SUMMARIES[`${repo}#${item.number}`],
            url: item.html_url,
          };
        })
        .filter((item) => item.mergedAt !== "");

      return contributions.sort(
        (a, b) =>
          new Date(b.mergedAt).getTime() - new Date(a.mergedAt).getTime(),
      );
    } catch {
      return [];
    }
  },
  ["open-source-contributions"],
  { revalidate: 86400 }, // Cache for 1 day (86400 seconds)
);
