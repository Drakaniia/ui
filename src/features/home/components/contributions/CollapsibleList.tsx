import { ChevronDown } from "lucide-react";
import { Collapsible } from "radix-ui";

import { Button } from "@/components/ui/button";

/**
 * Renders a list with a "Show more / Show less" toggle once the item count
 * exceeds `max`. Ported from chanhdai.com's `collapsible-list` and adapted to
 * the local `Button`.
 */
export function CollapsibleList<T>({
  items,
  max = 3,
  keyExtractor,
  renderItem,
}: {
  items: T[];
  max?: number;
  keyExtractor?: (item: T) => string;
  renderItem: (item: T) => React.ReactNode;
}) {
  return (
    <Collapsible.Root className="group/collapsible">
      <ul>
        {items.slice(0, max).map((item, index) => (
          <li
            key={keyExtractor ? keyExtractor(item) : index}
            className="border-b border-edge"
          >
            {renderItem(item)}
          </li>
        ))}
      </ul>
      <Collapsible.Content>
        <ul>
          {items.slice(max).map((item, index) => (
            <li
              key={keyExtractor ? keyExtractor(item) : max + index}
              className="border-b border-edge"
            >
              {renderItem(item)}
            </li>
          ))}
        </ul>
      </Collapsible.Content>
      {items.length > max && (
        <div className="screen-line-top -mt-px flex items-center justify-center py-4">
          <Collapsible.Trigger asChild>
            <Button
              variant="secondary"
              size="sm"
              className="gap-2 pr-2.5 pl-3 shadow-[inset_0_0_1px] shadow-foreground/20"
            >
              <span className="hidden group-data-[state=open]/collapsible:block">
                Show less
              </span>
              <span className="group-data-[state=open]/collapsible:hidden">
                Show more
              </span>
              <ChevronDown className="transition-transform group-data-[state=open]/collapsible:rotate-180" />
            </Button>
          </Collapsible.Trigger>
        </div>
      )}
    </Collapsible.Root>
  );
}
