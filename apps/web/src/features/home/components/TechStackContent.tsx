"use client";

import Link from "next/link";

import { SimpleIcon } from "@/components/common/SimpleIcon";
import { cn } from "@/lib/ui/cn";

type StackItem = {
  key: string;
  title: string;
  href: string;
  iconSlug: string;
};

export default function TechStackContent({
  grouped,
}: {
  grouped: Record<string, StackItem[]>;
}) {
  const categories = Object.keys(grouped);

  return (
    <>
      {categories.map((category, index) => {
        const items = grouped[category];
        if (!items) return null;

        const isLast = index === categories.length - 1;

        return (
          <div
            key={category}
            className={cn("border-b border-edge", isLast && "border-none")}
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
                  {items.map((item) => (
                    <li key={item.key} className="flex">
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
                        <SimpleIcon
                          slug={item.iconSlug}
                          size="0.875rem"
                          className="shrink-0"
                        />
                        <span className="truncate">{item.title}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        );
      })}
    </>
  );
}
