"use client";

import { useState } from "react";
import { ArrowUpRight, Terminal } from "lucide-react";
import { Collapsible } from "radix-ui";

import { ChevronsUpDownIcon } from "@/components/common/ChevronsUpDownIcon";
import { Separator } from "@/components/ui/separator";
import { formatDate } from "@/lib/utils";
import type { Contribution } from "@/features/home/data/contributions";

import { IconTile } from "./IconTile";

/**
 * Hybrid row: the full-width row is the collapsible trigger and toggles a
 * truncated excerpt of the real PR body, while the arrow icon opens the PR in
 * a new tab. The chevrons morph up/down as the row expands, matching
 * chanhdai.com's award items. Rows without a description are plain rows whose
 * arrow still opens the PR.
 */
export function ContributionItem({
  contribution,
}: {
  contribution: Contribution;
}) {
  const canExpand = Boolean(contribution.description);
  const [open, setOpen] = useState(false);

  return (
    <Collapsible.Root disabled={!canExpand} open={open} onOpenChange={setOpen}>
      <div className="flex items-center transition-colors hover:bg-accent/50">
        <IconTile className="mx-4">
          <Terminal aria-hidden />
        </IconTile>
        <div className="flex-1 border-l border-dashed border-edge">
          <div className="flex items-center">
            <Collapsible.Trigger asChild>
              <button
                type="button"
                className="flex min-w-0 flex-1 cursor-pointer items-center gap-2 p-4 pr-2 text-left"
              >
                <div className="min-w-0 flex-1">
                  <h3 className="mb-1 leading-snug font-medium text-balance">
                    {contribution.title}
                  </h3>
                  <dl className="flex flex-wrap items-center gap-x-2 text-sm text-muted-foreground">
                    <div>
                      <dt className="sr-only">Repository</dt>
                      <dd>{contribution.repo}</dd>
                    </div>
                    <Separator
                      className="h-4"
                      orientation="vertical"
                      aria-hidden
                    />
                    {contribution.type && (
                      <>
                        <div>
                          <dt className="sr-only">Type</dt>
                          <dd>{contribution.type}</dd>
                        </div>
                        <Separator
                          className="h-4"
                          orientation="vertical"
                          aria-hidden
                        />
                      </>
                    )}
                    <div>
                      <dt className="sr-only">Merged on</dt>
                      <dd>
                        <time dateTime={contribution.mergedAt}>
                          {/* Date portion only, so UTC timestamps don't shift the
                              day under local timezone formatting. */}
                          {formatDate(
                            contribution.mergedAt.slice(0, 10),
                            "dd.MM.yyyy",
                          )}
                        </time>
                      </dd>
                    </div>
                  </dl>
                </div>
                {canExpand && (
                  <ChevronsUpDownIcon
                    isOpen={open}
                    duration={0.15}
                    className="size-4 shrink-0"
                  />
                )}
              </button>
            </Collapsible.Trigger>
            <a
              href={contribution.url}
              target="_blank"
              rel="noopener"
              aria-label={`Open pull request #${contribution.number}`}
              className="relative mx-2 flex size-6 shrink-0 items-center justify-center text-muted-foreground after:absolute after:-inset-2 transition-colors hover:text-foreground [&_svg]:pointer-events-none [&_svg]:size-4"
            >
              <ArrowUpRight aria-hidden />
            </a>
          </div>
        </div>
      </div>
      {canExpand && (
        <Collapsible.Content className="overflow-hidden data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:slide-in-from-top-1 duration-200">
          <div className="border-t border-edge bg-muted/30 px-4 py-3">
            <p className="text-sm leading-relaxed text-balance text-muted-foreground">
              {contribution.description}
            </p>
            <a
              href={contribution.url}
              target="_blank"
              rel="noopener"
              className="mt-2.5 inline-flex items-center gap-1 text-xs font-medium text-foreground/80 transition-colors hover:text-foreground hover:underline"
            >
              Read more on GitHub
              <ArrowUpRight className="size-3" aria-hidden />
            </a>
          </div>
        </Collapsible.Content>
      )}
    </Collapsible.Root>
  );
}
