import { Suspense } from "react";

import { LazyRender } from "@/components/common/LazyRender";
import {
  GitHubContributions,
  GitHubContributionsFallback,
} from "@/components/github-contributions";
import { getCachedContributions } from "@/lib/get-cached-contributions";

async function GitHubContributionsContent() {
  const contributions = await getCachedContributions("Drakaniia");

  return (
    <LazyRender placeholder={<GitHubContributionsFallback />}>
      <GitHubContributions
        contributions={contributions}
        githubProfileUrl="https://github.com/Drakaniia"
      />
    </LazyRender>
  );
}

export function GitHubContributionsSection() {
  return (
    <section className="mx-auto w-full max-w-5xl px-4 py-8">
      <h2 className="mb-6 text-2xl font-semibold tracking-tight">
        GitHub Activity
      </h2>
      <Suspense fallback={<GitHubContributionsFallback />}>
        <GitHubContributionsContent />
      </Suspense>
    </section>
  );
}
