import { Collapsible } from "radix-ui";

import { ShowMoreToggle } from "./ShowMoreToggle";

/**
 * Renders a list with a "Show more / Show less" toggle once the item count
 * exceeds `max`. Ported from chanhdai.com's `collapsible-list`; the toggle
 * itself lives in the client-only `ShowMoreToggle`.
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
    <Collapsible.Root>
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
      {items.length > max && <ShowMoreToggle />}
    </Collapsible.Root>
  );
}
