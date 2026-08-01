import Link from "next/link";
import { TECH_STACK, groupByCategory } from "@/features/home/data/tech-stack";
import { SimpleIcon } from "@/components/common/SimpleIcon";
import { cn } from "@/lib/ui/cn";

const ID = "stack";

export function TechStackSection() {
  const grouped = groupByCategory(TECH_STACK);
  const categories = Object.keys(grouped);

  return (
    <section
      id={ID}
      className="mx-auto max-w-5xl border-x border-edge px-0 py-0 relative"
    >
      {/* Layer 1 (absolute background): full-height vertical lines + grey fill */}
      <div
        className="absolute inset-0 flex justify-center pointer-events-none"
        aria-hidden
      >
        <div className="w-full max-w-2xl border-l border-r border-edge bg-[#1a2127]" />
      </div>

      {/* Layer 2 (content): full-width border-b horizontals, centered content */}
      <div className="relative">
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
                      className="font-mono text-xs tabular-nums text-muted-foreground/50 select-none"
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
                            "flex h-7 items-center gap-1.5 rounded-full px-2.5",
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
      </div>
    </section>
  );
}
