import { cn } from "@/lib/utils";
import FadeGrid from "@/components/common/FadeGrid";

interface BlogPostTitleProps {
  title: string;
  /** Heading level. Page titles should pass "h1"; section titles stay "h2". */
  as?: "h1" | "h2";
  textStyleClassName?: string;
  gridId?: string;
}
export default function BlogPostTitle({
  title,
  as: As = "h2",
  textStyleClassName = "text-3xl sm:text-4xl font-bold",
  gridId,
}: BlogPostTitleProps) {
  return (
    <div
      className={cn(
        "relative flex w-full px-4 py-4 text-muted-foreground/10 md:px-6 xl:px-12",
      )}
    >
      <FadeGrid
        gridId={gridId}
        maskClassName="mask-[linear-gradient(to_right,black,transparent_40%,transparent_60%,black)]"
      />
      <As
        className={cn(
          "text-foreground relative text-center mx-auto tracking-tight",
          textStyleClassName,
        )}
      >
        {title}
      </As>
    </div>
  );
}
