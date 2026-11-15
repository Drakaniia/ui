"use client";

import dynamic from "next/dynamic";

import { LazyRender } from "@/components/common/LazyRender";
import type { Activity } from "@/components/contribution-graph";

const GitHubContributionsContent = dynamic(
  () =>
    import("@/components/github-contributions").then(
      (m) => m.GitHubContributions,
    ),
  { ssr: false, loading: () => <GraphSkeleton /> },
);

function GraphSkeleton() {
  return (
    <div
      aria-hidden
      className="h-40.5 w-full animate-pulse rounded-lg bg-muted/40"
    />
  );
}

export default function GitHubContributionsLazy({
  contributions,
  githubProfileUrl,
}: {
  contributions: Activity[];
  githubProfileUrl: string;
}) {
  return (
    <LazyRender placeholder={<GraphSkeleton />}>
      <GitHubContributionsContent
        contributions={contributions}
        githubProfileUrl={githubProfileUrl}
      />
    </LazyRender>
  );
}
