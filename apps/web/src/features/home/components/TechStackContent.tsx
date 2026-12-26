"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronDownIcon } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";

import { SimpleIcon } from "@/components/common/SimpleIcon";
import { cn } from "@/lib/utils";

type StackItem = {
  key: string;
  title: string;
  href: string;
  iconSlug: string;
};

const FEATURED_KEYS = ["typescript", "svelte", "rust"] as const;
const EASE_OUT = [0.22, 1, 0.36, 1] as const;

function StackPill({ item }: { item: StackItem }) {
  return (
    <Link
      href={item.href}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        "group flex h-7 items-center gap-1.5 rounded-full px-2.5",
        "bg-background text-xs font-medium",
        "border border-edge",
        "text-foreground/80",
        "transition-all duration-200",
        "hover:border-foreground/30 hover:text-foreground",
        "active:scale-[0.97]",
      )}
    >
      <SimpleIcon slug={item.iconSlug} size="0.875rem" className="shrink-0" />
      <span className="truncate">{item.title}</span>
    </Link>
  );
}

export default function TechStackContent({
  grouped,
}: {
  grouped: Record<string, StackItem[]>;
}) {
  const [expanded, setExpanded] = useState(false);
  const categories = Object.keys(grouped);

  const byKey = new Map(
    categories.flatMap((c) =>
      (grouped[c] ?? []).map((item) => [item.key, item] as const),
    ),
  );
  const featured = FEATURED_KEYS.map((key) => byKey.get(key)).filter(
    (item): item is StackItem => Boolean(item),
  );

  return (
    <AnimatePresence mode="wait" initial={false}>
      {!expanded ? (
        <motion.div
          key="minimal"
          initial={{ opacity: 0, y: 8 }}
          animate={{
            opacity: 1,
            y: 0,
            transition: { duration: 0.25, ease: EASE_OUT },
          }}
          exit={{
            opacity: 0,
            y: -6,
            transition: { duration: 0.15, ease: "easeIn" },
          }}
          className="mx-auto flex max-w-2xl flex-wrap items-center justify-between gap-3 px-5 py-4"
        >
          <ul className="flex flex-wrap gap-1.5" aria-label="Core stack">
            {featured.map((item) => (
              <li key={item.key} className="flex">
                <StackPill item={item} />
              </li>
            ))}
          </ul>

          <button
            type="button"
            onClick={() => setExpanded(true)}
            aria-expanded={false}
            className={cn(
              "inline-flex h-7 items-center gap-1 rounded-full px-3",
              "border border-edge bg-background text-xs font-medium text-muted-foreground",
              "transition-colors duration-200 hover:border-foreground/30 hover:text-foreground",
              "active:scale-[0.97] cursor-pointer",
            )}
          >
            <span>Show all stack</span>
            <ChevronDownIcon className="size-3.5" aria-hidden />
          </button>
        </motion.div>
      ) : (
        <motion.div
          key="full"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1, transition: { duration: 0.15 } }}
          exit={{
            opacity: 0,
            y: -6,
            transition: { duration: 0.15, ease: "easeIn" },
          }}
        >
          {categories.map((category, index) => {
            const items = grouped[category];
            if (!items) return null;

            return (
              <motion.div
                key={category}
                initial={{ opacity: 0, y: 12 }}
                animate={{
                  opacity: 1,
                  y: 0,
                  transition: {
                    duration: 0.32,
                    delay: index * 0.045,
                    ease: EASE_OUT,
                  },
                }}
                className="border-b border-edge"
              >
                <div className="mx-auto max-w-2xl px-5 py-4">
                  <div className="grid items-start gap-y-2 sm:grid-cols-[11rem_1fr]">
                    {/* Category label — left column */}
                    <div className="flex items-center gap-2">
                      <span
                        className="font-mono text-xs tabular-nums text-muted-foreground/70 select-none"
                        aria-hidden
                      >
                        {(index + 1).toString().padStart(2, "0")}
                      </span>
                      <h3 className="text-sm font-medium text-muted-foreground">
                        {category}
                      </h3>
                    </div>

                    {/* Tech pills — right column */}
                    <ul
                      className="flex flex-wrap gap-1.5 sm:border-l sm:border-edge sm:pl-3"
                      aria-label={category}
                    >
                      {items.map((item, itemIndex) => (
                        <motion.li
                          key={item.key}
                          initial={{ opacity: 0, y: 6 }}
                          animate={{
                            opacity: 1,
                            y: 0,
                            transition: {
                              duration: 0.24,
                              delay: index * 0.045 + itemIndex * 0.02,
                              ease: EASE_OUT,
                            },
                          }}
                          className="flex"
                        >
                          <StackPill item={item} />
                        </motion.li>
                      ))}
                    </ul>
                  </div>
                </div>
              </motion.div>
            );
          })}

          <div className="mx-auto flex max-w-2xl justify-center px-5 py-3">
            <button
              type="button"
              onClick={() => setExpanded(false)}
              aria-expanded={true}
              className={cn(
                "inline-flex h-7 items-center gap-1 rounded-full px-3",
                "border border-edge bg-background text-xs font-medium text-muted-foreground",
                "transition-colors duration-200 hover:border-foreground/30 hover:text-foreground",
                "active:scale-[0.97] cursor-pointer",
              )}
            >
              <span>Show less</span>
              <ChevronDownIcon className="size-3.5 rotate-180" aria-hidden />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
