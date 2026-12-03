"use client";

import type { TOCItemType } from "fumadocs-core/toc";
import * as Primitive from "fumadocs-core/toc";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "fumadocs-ui/components/ui/collapsible";
import { useTreePath } from "fumadocs-ui/contexts/tree";
import { ChevronDown } from "lucide-react";
import {
  type ComponentProps,
  createContext,
  type HTMLAttributes,
  use,
  useEffect,
  useEffectEvent,
  useMemo,
  useRef,
  useState,
} from "react";
import { cn } from "@/lib/utils";
import { useNav, usePageStyles } from "./DocsLayoutContext";
import { docsCopy } from "./docs-copy";

const TocPopoverContext = createContext<{
  open: boolean;
  setOpen: (open: boolean) => void;
} | null>(null);

class MissingTocPopoverContextError extends Error {
  constructor() {
    super("DocsTOCPopoverTrigger must be rendered inside DocsTOCPopover.");
    this.name = "MissingTocPopoverContextError";
  }
}

export function DocsTOCPopoverTrigger({
  items,
  ...props
}: ComponentProps<"button"> & { items: TOCItemType[] }) {
  const ctx = use(TocPopoverContext);
  if (!ctx) throw new MissingTocPopoverContextError();
  const { open } = ctx;
  const active = Primitive.useActiveAnchor();
  const selected = useMemo(
    () => items.findIndex((item) => active === item.url.slice(1)),
    [items, active],
  );
  const path = useTreePath().at(-1);
  const showItem = selected !== -1 && !open;

  return (
    <CollapsibleTrigger
      {...props}
      className={cn(
        "text-foreground flex flex-row items-center gap-2.5 px-4 py-2.5 text-start text-sm focus-visible:outline-none md:px-6 [&_svg]:size-4 [&_svg]:shrink-0",
        props.className,
      )}
    >
      <ProgressCircle
        value={(selected + 1) / items.length}
        max={1}
        className="text-foreground"
      />
      <span className="grid flex-1 *:col-start-1 *:row-start-1 *:my-auto">
        <span
          className={cn(
            "truncate transition-all",
            open && "text-foreground",
            showItem && "pointer-events-none -translate-y-full opacity-0",
          )}
        >
          {path?.name ?? docsCopy.toc}
        </span>
        <span
          className={cn(
            "truncate transition-all",
            !showItem && "pointer-events-none translate-y-full opacity-0",
          )}
        >
          {items[selected]?.title}
        </span>
      </span>
      <ChevronDown
        className={cn("transition-transform", open && "rotate-180")}
      />
    </CollapsibleTrigger>
  );
}

type ProgressCircleProps = Omit<ComponentProps<"svg">, "strokeWidth"> & {
  readonly max?: number;
  readonly min?: number;
  readonly size?: number;
  readonly strokeWidth?: number;
  readonly value: number;
};

function ProgressCircle({
  value,
  strokeWidth = 2,
  size = 24,
  min = 0,
  max = 100,
  ...restSvgProps
}: ProgressCircleProps) {
  const normalizedValue = clamp(value, min, max);
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const progress = (normalizedValue / max) * circumference;
  const circleProps = {
    cx: size / 2,
    cy: size / 2,
    fill: "none",
    r: radius,
    strokeWidth,
  };

  return (
    <svg
      role="progressbar"
      viewBox={`0 0 ${size} ${size}`}
      aria-valuenow={normalizedValue}
      aria-valuemin={min}
      aria-valuemax={max}
      {...restSvgProps}
    >
      <circle {...circleProps} className="stroke-current/25" />
      <circle
        {...circleProps}
        stroke="currentColor"
        strokeDasharray={circumference}
        strokeDashoffset={circumference - progress}
        strokeLinecap="round"
        transform={`rotate(-90 ${size / 2} ${size / 2})`}
        className="transition-all"
      />
    </svg>
  );
}

function clamp(input: number, min: number, max: number): number {
  if (input < min) return min;
  if (input > max) return max;
  return input;
}

export function DocsTOCPopoverContent(props: ComponentProps<"div">) {
  return (
    <CollapsibleContent
      data-toc-popover=""
      {...props}
      className={cn("flex max-h-[50vh] flex-col", props.className)}
    >
      {props.children}
    </CollapsibleContent>
  );
}

export function DocsTOCPopover(props: HTMLAttributes<HTMLDivElement>) {
  const ref = useRef<HTMLElement>(null);
  const [open, setOpen] = useState(false);
  const { tocNav } = usePageStyles();
  const { isTransparent } = useNav();

  const onClick = useEffectEvent((event: Event) => {
    if (!open) return;

    if (ref.current && !ref.current.contains(event.target as HTMLElement)) {
      setOpen(false);
    }
  });

  useEffect(() => {
    window.addEventListener("click", onClick);

    return () => {
      window.removeEventListener("click", onClick);
    };
  }, []);

  return (
    <div
      {...props}
      className={cn("sticky z-10 overflow-visible", tocNav, props.className)}
      style={{
        ...props.style,
        top: "var(--header-height)",
      }}
    >
      <TocPopoverContext
        value={useMemo(
          () => ({
            open,
            setOpen,
          }),
          [open],
        )}
      >
        <Collapsible open={open} onOpenChange={setOpen} asChild>
          <header
            ref={ref}
            id="nd-tocnav"
            {...props}
            className={cn(
              "border-b backdrop-blur-xl transition-colors",
              (!isTransparent || open) && "bg-background/40",
              open && "shadow-lg",
            )}
          >
            {props.children}
          </header>
        </Collapsible>
      </TocPopoverContext>
    </div>
  );
}
