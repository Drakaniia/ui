import { cn } from "@/lib/utils";
import React, { type FC } from "react";

interface Props {
  children: React.ReactNode;
  className?: string;
}

const BrowserWrapper: FC<Props> = ({ children, className }) => {
  return (
    <div
      className={cn(
        "group flex min-w-0 flex-col overflow-clip rounded-xl border border-edge bg-card text-sm shadow-xs transition-colors focus-within:border-ring",
        className,
      )}
    >
      <div
        aria-hidden="true"
        className="flex items-center gap-1.5 border-b border-edge bg-muted/60 px-3 py-2"
      >
        <span className="size-2 rounded-full bg-brand-red" />
        <span className="size-2 rounded-full bg-muted-foreground/35" />
        <span className="size-2 rounded-full bg-muted-foreground/35" />
      </div>
      {/* flex-1 lets the child (e.g. a card) fill the wrapper's height so all
          grid cards in a row stay equal-height */}
      <div className="flex-1">{children}</div>
    </div>
  );
};

export default BrowserWrapper;
