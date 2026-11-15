import { Suspense } from "react";
import { ArrowUpRight } from "lucide-react";

import Title from "@/components/layout/main/Title";
import { getContributions } from "@/features/home/data/get-contributions";
import { PanelTitleCopy } from "./PanelTitleCopy";
import { CollapsibleList } from "./contributions/CollapsibleList";
import { ContributionItem } from "./contributions/ContributionItem";

const ID = "contributions";

/**
 * Open-source contributions panel listing merged pull requests, placed after
 * Insights on the home page. Modeled on chanhdai.com's Awards/Certifications
 * panels; hidden entirely when no contributions can be loaded.
 */
export async function ContributionsSection() {
  const contributions = await getContributions();

  if (contributions.length === 0) return null;

  return (
    <section
      id={ID}
      data-slot="panel"
      className="screen-line-top screen-line-bottom border-x border-edge"
    >
      <header data-slot="panel-header" className="screen-line-bottom">
        <Title
          title={
            <>
              <a href={`#${ID}`} className="text-foreground tracking-tight">
                Contributions
              </a>
              <sup className="top-[-0.75em] ml-1.5 text-sm font-medium tracking-normal text-muted-foreground">
                ({contributions.length})
              </sup>
              <PanelTitleCopy id={ID} className="right-4" />
            </>
          }
          gridId="contributions-grid"
          textStyleClassName="group/panel-title text-2xl font-semibold sm:text-3xl"
        />
      </header>

      <CollapsibleList
        items={contributions}
        max={6}
        keyExtractor={(item) => `${item.repo}#${item.number}`}
        renderItem={(item) => <ContributionItem contribution={item} />}
      />

      <div className="screen-line-top flex items-center justify-center py-4">
        <a
          href="https://github.com/Drakaniia"
          target="_blank"
          rel="noopener"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          View all contributions
          <ArrowUpRight className="size-4" />
        </a>
      </div>
    </section>
  );
}

// ── Skeleton Fallback ──────────────────────────────────────────────────

export function ContributionsSectionFallback() {
  return (
    <section
      data-slot="panel"
      className="screen-line-top screen-line-bottom h-40 animate-pulse border-x border-edge"
    />
  );
}

// ── Suspense Wrapper ───────────────────────────────────────────────────

export function Contributions() {
  return (
    <Suspense fallback={<ContributionsSectionFallback />}>
      <ContributionsSection />
    </Suspense>
  );
}
