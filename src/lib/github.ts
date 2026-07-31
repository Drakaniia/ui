/**
 * Parses a GitHub URL to extract owner and repository name.
 * @param githubUrl - The GitHub repository URL
 * @returns Object containing owner and repo, or null if parsing fails
 */
export function parseGitHubUrl(
  githubUrl: string,
): { owner: string; repo: string } | null {
  try {
    const urlObj = new URL(githubUrl);
    const parts = urlObj.pathname.split("/").filter(Boolean);

    if (parts.length >= 2) {
      const [owner, repo] = parts;
      if (owner && repo) {
        // Strip trailing ".git" (e.g. "https://github.com/owner/repo.git")
        return { owner, repo: repo.replace(/\.git$/i, "") };
      }
    }
  } catch (error) {
    if (process.env.NODE_ENV === "development") {
      console.error("Failed to parse GitHub URL:", githubUrl, error);
    }
  }
  return null;
}
