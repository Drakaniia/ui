/**
 * Line Nav — vertical navigation with a line marker that expands on hover
 * and on the active item.
 *
 * Inspired by Devouring Details and Skiper UI.
 * Registry source: https://chanhdai.com/components/line-nav
 */
"use client";

import { memo, useEffect, useRef } from "react";
import { motion } from "motion/react";

import { cn } from "@/lib/utils";

const lineVariants = {
  normal: { width: 24 },
  active: { width: 40 },
  hover: { width: 40 },
};

export type LineNavItem = {
  title: string;
  href: string;
};

export type LineNavProps = {
  className?: string;
  items: LineNavItem[];
  /** Href of the active item. */
  activeHref?: string;
  /** Accessible name for the navigation landmark. */
  "aria-label"?: string;
  /** Scroll the active item into view on mount. */
  scrollActiveIntoView?: boolean;
  /** Called when an item is clicked. */
  onItemClick?: (
    item: LineNavItem,
    event: React.MouseEvent<HTMLAnchorElement>,
  ) => void;
};

export function LineNav({
  className,
  items,
  activeHref,
  "aria-label": ariaLabel,
  scrollActiveIntoView = false,
  onItemClick,
}: LineNavProps) {
  const activeItemRef = useRef<HTMLAnchorElement | null>(null);

  useEffect(() => {
    if (scrollActiveIntoView) {
      activeItemRef.current?.scrollIntoView({ block: "center" });
    }
  }, [scrollActiveIntoView]);

  return (
    <nav
      aria-label={ariaLabel}
      className={cn("flex flex-col gap-1 py-0", className)}
      style={
        {
          "--line-nav-width": `${lineVariants.normal.width}px`,
          "--line-nav-active": "var(--primary)",
        } as React.CSSProperties
      }
    >
      {items.map((item, index) => {
        const isActive = item.href === activeHref;

        return (
          <LineNavItem
            key={item.href}
            ref={isActive ? activeItemRef : undefined}
            title={item.title}
            href={item.href}
            active={isActive}
            isLast={index === items.length - 1}
            onClick={
              onItemClick ? (event) => onItemClick(item, event) : undefined
            }
          />
        );
      })}
    </nav>
  );
}

const LineNavItem = memo(function LineNavItem({
  ref,
  title,
  href,
  active = false,
  isLast = false,
  onClick,
}: {
  ref?: React.Ref<HTMLAnchorElement>;
  title: string;
  href: string;
  active?: boolean;
  isLast?: boolean;
  onClick?: React.MouseEventHandler<HTMLAnchorElement>;
}) {
  return (
    <>
      <motion.a
        ref={ref}
        aria-current={active ? "page" : undefined}
        className="group relative flex h-5 items-center gap-3 after:absolute after:top-1/2 after:left-0 after:size-full after:-translate-y-1/2 after:p-3.5"
        href={href}
        initial={false}
        animate={active ? "active" : "normal"}
        whileHover="hover"
        onClick={onClick}
      >
        <motion.span
          className="block h-px shrink-0 bg-foreground/20 transition-[background-color] ease-out group-hover:bg-[var(--line-nav-active)] group-aria-[current=page]:bg-[var(--line-nav-active)]"
          variants={lineVariants}
          transition={{ type: "spring", stiffness: 200, damping: 20 }}
        />
        <span className="text-sm whitespace-nowrap text-muted-foreground transition-[color] ease-out group-hover:text-primary group-aria-[current=page]:text-primary">
          {title}
        </span>
      </motion.a>

      {!isLast && (
        <span className="block h-px w-(--line-nav-width) bg-foreground/20" />
      )}
    </>
  );
});
