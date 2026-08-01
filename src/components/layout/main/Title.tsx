import { cn } from "@/lib/utils";
import FadeGrid from "@/components/common/FadeGrid";

interface SectionTitleProps {
  title: string;
  textStyleClassName?: string;
  gridId?: string;
}
export default function Title({
  title,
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
      <h2
        className={cn(
          "text-foreground relative mx-auto text-center tracking-tight",
          textStyleClassName,
        )}
      >
        {title}
      </h2>
    </div>
  );
}
