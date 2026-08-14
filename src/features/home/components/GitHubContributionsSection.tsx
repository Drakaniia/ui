import { Suspense } from "react";

import GitHubContributionsLazy from "./GitHubContributionsLazy";
import { getCachedContributions } from "@/lib/get-cached-contributions";

function ContributionsSkeleton() {
  return (
    <div
      aria-hidden
      className="h-40.5 w-full animate-pulse rounded-lg bg-muted/40"
    />
  );
}

async function GitHubContributionsContent() {
  const contributions = await getCachedContributions("Drakaniia");

  return (
    <GitHubContributionsLazy
      contributions={contributions}
      githubProfileUrl="https://github.com/Drakaniia"
    />
  );
}

export function GitHubContributionsSection() {
  return (
    <section id="github" className="mx-auto w-full max-w-5xl px-4 py-8">
      <h2 className="mb-6 text-2xl font-semibold tracking-tight">
        GitHub Activity
      </h2>
      <Suspense fallback={<ContributionsSkeleton />}>
        <GitHubContributionsContent />
      </Suspense>
    </section>
  );
}
