"use client";

import { getGitHubStars } from "@/actions/github";
import GitHubStars from "./GithubStars";
import { SOURCE_CODE_GITHUB_REPO } from "@/lib/config";
import { useEffect, useState } from "react";

export default function Github() {
  const [stargazersCount, setStargazersCount] = useState(0);

  useEffect(() => {
    async function fetchStars() {
      // Don't fetch if repo is not properly configured
      if (!SOURCE_CODE_GITHUB_REPO || !SOURCE_CODE_GITHUB_REPO.includes("/")) {
        return;
      }

      const [owner, repo] = SOURCE_CODE_GITHUB_REPO.split("/");
      if (!owner || !repo) return;

      try {
        // Route through the server action so a missing/private repo (404)
        // never surfaces as a failed request in the browser console.
        const { stars } = await getGitHubStars(owner, repo);
        setStargazersCount(stars);
      } catch {
        // Silently fail - GitHub API may be rate-limited or blocked
        // This is expected behavior and not a critical error
      }
    }
    fetchStars();
  }, []);

  return (
    <GitHubStars
      repo={SOURCE_CODE_GITHUB_REPO}
      stargazersCount={stargazersCount}
    />
  );
}
