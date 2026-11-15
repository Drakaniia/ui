import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

/**
 * Shared prose paragraph. Used by the MDX component map (so markdown paragraphs
 * are styled) and by React components that sit inside MDX content, so both
 * render identically.
 */
export function Paragraph({
  className,
  ...props
}: HTMLAttributes<HTMLParagraphElement>) {
  return (
    <p
      className={cn(
        "leading-7.5! text-pretty text-foreground/80 dark:text-foreground/60 text-base font-normal my-4",
        className,
      )}
      {...props}
    />
  );
}
