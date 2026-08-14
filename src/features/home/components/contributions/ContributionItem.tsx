import { ArrowUpRight, ChevronDown, Terminal } from "lucide-react";
import { Collapsible } from "radix-ui";

import { Separator } from "@/components/ui/separator";
import { cn, formatDate } from "@/lib/utils";
import type { Contribution } from "@/features/home/data/contributions";

import { IconTile } from "./IconTile";

/**
 * Hybrid row: the title and arrow icon open the PR in a new tab, while the
 * chevron expands a truncated excerpt of the real PR body. Rows without a
 * description are plain links (no chevron). Modeled on chanhdai.com's
 * award/bookmark items.
 */
export function ContributionItem({
  contribution,
}: {
  contribution: Contribution;
}) {
  const canExpand = Boolean(contribution.description);

  return (
    <Collapsible.Root disabled={!canExpand} className="group/collapsible">
      <div className="flex items-center transition-colors hover:bg-accent/50">
        <IconTile className="mx-4">
          <Terminal aria-hidden />
        </IconTile>
        <div className="flex-1 border-l border-dashed border-edge">
          <div className="flex w-full items-center gap-2 p-4 pr-2 text-left">
            <div className="flex-1">
              <h3 className="mb-1 leading-snug font-medium text-balance">
                <a
                  href={contribution.url}
                  target="_blank"
                  rel="noopener"
                  className="hover:underline"
                >
                  {contribution.title}
                </a>
              </h3>
              <dl className="flex flex-wrap items-center gap-x-2 text-sm text-muted-foreground">
                <div>
                  <dt className="sr-only">Repository</dt>
                  <dd>{contribution.repo}</dd>
                </div>
                <Separator className="h-4" orientation="vertical" aria-hidden />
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
            <a
              href={contribution.url}
              target="_blank"
              rel="noopener"
              aria-label={`Open pull request #${contribution.number}`}
              className="relative flex size-6 shrink-0 items-center justify-center text-muted-foreground after:absolute after:-inset-2 transition-colors hover:text-foreground [&_svg]:pointer-events-none [&_svg]:size-4"
            >
              <ArrowUpRight aria-hidden />
            </a>
            {canExpand && (
              <Collapsible.Trigger
                className={cn(
                  "relative flex size-6 shrink-0 items-center justify-center text-muted-foreground after:absolute after:-inset-2 transition-all duration-200 hover:text-foreground group-data-[state=open]/collapsible:rotate-180 [&_svg]:pointer-events-none [&_svg]:size-4",
                )}
                aria-label={canExpand ? "Toggle description" : undefined}
              >
                <ChevronDown aria-hidden />
              </Collapsible.Trigger>
            )}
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
