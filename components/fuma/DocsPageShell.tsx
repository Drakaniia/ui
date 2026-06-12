"use client";

import type { HTMLAttributes } from "react";
import { useMemo } from "react";
import { cn } from "@/lib/utils";
import { usePageStyles } from "./DocsLayoutContext";
import { docsCopy } from "./docs-copy";

export function DocsPageBody(props: HTMLAttributes<HTMLDivElement>) {
  const { page } = usePageStyles();

  return (
    <div
      id="nd-page"
      {...props}
      className={cn("flex w-full min-w-0 flex-col", page, props.className)}
    >
      {props.children}
    </div>
  );
}

export function DocsPageArticle({
  prose = true,
  ...props
}: HTMLAttributes<HTMLElement> & { prose?: boolean }) {
  const { article } = usePageStyles();

  return (
    <article
      {...props}
      className={cn(
        "flex w-full flex-1 flex-col gap-6 xl:mx-auto",
        prose && "px-4 pt-4 md:px-6 xl:px-12",
        article,
        props.className,
      )}
    >
      {props.children}
    </article>
  );
}

export function LastUpdate(props: { date: Date }) {
  const date = useMemo(() => props.date.toLocaleDateString(), [props.date]);

  return (
    <p className="text-fd-muted-foreground text-sm">
      {docsCopy.lastUpdate} {date}
    </p>
  );
}
