import { cn } from "@/lib/utils";
import FadeGrid from "@/components/common/FadeGrid";
import type { ReactNode } from "react";

interface SectionTitleProps {
  title: ReactNode;
  /** Heading level. Page titles should pass "h1"; section titles stay "h2". */
  as?: "h1" | "h2";
  textStyleClassName?: string;
  gridId?: string;
}
export default function Title({
  title,
  as: As = "h2",
  textStyleClassName,
  gridId,
}: SectionTitleProps) {
  return (
    <div
      className={cn(
        "relative mx-auto flex w-full justify-center px-4 text-muted-foreground/15",
        As === "h1" ? "py-6 sm:py-8" : "py-4 sm:py-5",
      )}
    >
      <FadeGrid gridId={gridId} />
      <As
        className={cn(
          "text-foreground relative mx-auto text-center font-semibold tracking-tight text-balance",
          As === "h1" ? "text-3xl md:text-4xl" : "text-2xl sm:text-3xl",
          textStyleClassName,
        )}
      >
        {title}
      </As>
    </div>
  );
}
