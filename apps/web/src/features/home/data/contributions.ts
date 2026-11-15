export interface Contribution {
  /** GitHub `owner/name`, e.g. `generalaction/emdash`. */
  repo: string;
  /** Pull request number within the repo. */
  number: number;
  /** PR title, e.g. `fix(terminals): correct Windows shell defaults`. */
  title: string;
  /** Conventional-commit type derived from the title (`fix`, `feat`, …). */
  type?: string;
  /** ISO date the PR was merged. */
  mergedAt: string;
  /**
   * Truncated excerpt of the real PR body (or a hand-written one-liner as
   * fallback), shown when the row is expanded.
   */
  description?: string;
  /** Link to the PR on GitHub. */
  url: string;
}

/**
 * Hand-written one-line summaries keyed by `repo#number`. Rows without an
 * entry are still valid links but are not expandable (no chevron).
 */
export const CONTRIBUTION_SUMMARIES: Record<string, string> = {
  "generalaction/emdash#2385":
    "Fixes Windows terminal shell defaults: bash resolves to Git Bash, WSL gets its own option, and the drawer auto-closes when the last terminal is closed.",
  "generalaction/emdash#2341":
    "Selecting an app in the Open In dropdown now saves it as preferred and launches it immediately, removing the extra click.",
  "generalaction/emdash#2340":
    "Opens the file manager via Electron's native shell.openPath instead of a shell command, so Explorer always lands on the right folder.",
  "generalaction/emdash#2113":
    "Fixes Windows file-tree duplication by rendering from a normalized hierarchical node model with POSIX paths and lazy loading.",
};
