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
        "group flex flex-col bg-accent rounded-xl corner-squircle shadow-md border-black/10 dark:border-white/10 border text-sm",
        className,
      )}
    >
      <div className="flex gap-2 p-2">
        <span className="size-3 rounded-full bg-red-500"></span>
        <span className="size-3 rounded-full bg-yellow-500"></span>
        <span className="size-3 rounded-full bg-green-500 "></span>
      </div>
      {/* flex-1 lets the child (e.g. a card) fill the wrapper's height so all
          grid cards in a row stay equal-height */}
      <div className="flex-1">{children}</div>
    </div>
  );
};

export default BrowserWrapper;
