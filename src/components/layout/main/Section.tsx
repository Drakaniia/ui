import BackgroundDots from "@/components/common/BackgroundDots";
import { cn } from "@/lib/utils";

interface SectionProps {
  children: React.ReactNode;
  gridId: string;
  id?: string;
  className?: string; // class for BackgroundDots
  containerClassName?: string; // class for the container div
}

export default function Section({
  children,
  gridId,
  id,
  className,
  containerClassName,
}: SectionProps) {
  return (
    <div
      id={id}
      className={cn(
        "relative mx-auto max-w-7xl px-6 py-8 md:py-10 lg:px-8",
        containerClassName,
      )}
    >
      <BackgroundDots
        gridId={gridId}
        className={cn("text-gray-200/80", className)}
      />
      {children}
    </div>
  );
}
