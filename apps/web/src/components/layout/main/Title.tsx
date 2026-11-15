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
  textStyleClassName = "text-2xl sm:text-3xl font-semibold",
  gridId,
}: SectionTitleProps) {
  return (
    <div
      className={cn(
        "relative mx-auto flex w-full justify-center py-4 text-muted-foreground/20",
      )}
    >
      <FadeGrid gridId={gridId} />
      <As
        className={cn(
          "text-foreground relative mx-auto text-center tracking-tight",
          textStyleClassName,
        )}
      >
        {title}
      </As>
    </div>
  );
}
