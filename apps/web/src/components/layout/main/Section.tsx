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
        "relative mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8 lg:py-10",
        containerClassName,
      )}
    >
      <BackgroundDots gridId={gridId} className={className} />
      {children}
    </div>
  );
}
