"use client";

import { usePathname } from "fumadocs-core/framework";
import Link from "fumadocs-core/link";
import type * as PageTree from "fumadocs-core/page-tree";
import { useTreeContext } from "fumadocs-ui/contexts/tree";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useMemo } from "react";
import { cn, isActive } from "@/lib/utils";
import { docsCopy } from "./docs-copy";

type Item = Pick<PageTree.Item, "description" | "name" | "url">;

export interface FooterProps {
  /**
   * Items including information for the next and previous page.
   */
  items?: {
    readonly next?: Item;
    readonly previous?: Item;
  };
}

type NavigationRoot = Pick<PageTree.Root | PageTree.Folder, "children">;

const listCache = new WeakMap<NavigationRoot, PageTree.Item[]>();

export function Footer({ items }: FooterProps) {
  const { root } = useTreeContext();
  const pathname = usePathname();

  const { previous, next } = useMemo(() => {
    if (items) return items;

    const cached = listCache.get(root);
    const list = cached ?? scanNavigationList(root.children);
    listCache.set(root, list);

    const idx = list.findIndex((item) => isActive(item.url, pathname, false));

    if (idx === -1) return {};
    return {
      next: list[idx + 1],
      previous: list[idx - 1],
    };
  }, [items, pathname, root]);

  return (
    <div
      className={cn(
        "@container grid gap-4 pb-6",
        previous && next ? "grid-cols-2" : "grid-cols-1",
      )}
    >
      {previous ? <FooterItem item={previous} index={0} /> : null}
      {next ? <FooterItem item={next} index={1} /> : null}
    </div>
  );
}

function scanNavigationList(tree: PageTree.Node[]): PageTree.Item[] {
  const list: PageTree.Item[] = [];

  for (const node of tree) {
    if (node.type === "folder") {
      if (node.index) {
        list.push(node.index);
      }

      list.push(...scanNavigationList(node.children));
      continue;
    }

    if (node.type === "page" && !node.external) {
      list.push(node);
    }
  }

  return list;
}

function FooterItem({ item, index }: { item: Item; index: 0 | 1 }) {
  const Icon = index === 0 ? ChevronLeft : ChevronRight;

  return (
    <Link
      href={item.url}
      className={cn(
        "hover:bg-fd-accent/80 hover:text-fd-accent-foreground flex flex-col gap-2 rounded-lg border p-4 text-sm transition-colors @max-lg:col-span-full",
        index === 1 && "text-end",
      )}
    >
      <div
        className={cn(
          "inline-flex items-center gap-1.5 font-medium",
          index === 1 && "flex-row-reverse",
        )}
      >
        <Icon className="-mx-1 size-4 shrink-0 rtl:rotate-180" />
        <p>{item.name}</p>
      </div>
      <p className="text-fd-muted-foreground truncate">
        {item.description ??
          (index === 0 ? docsCopy.previousPage : docsCopy.nextPage)}
      </p>
    </Link>
  );
}
