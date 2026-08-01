"use client";

import { AlMark } from "@/components/common/AlMark";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { memo } from "react";

// Logo — pixel-art "AL" SVG mark matching chanhdai.com style
const Logo = memo(({ className }: { className?: string }) => {
  return (
    <Link
      className={cn(
        "flex shrink-0 items-center text-foreground transition-opacity hover:opacity-80",
        className,
      )}
      href="/"
      aria-label="Go to homepage"
    >
      <AlMark className="h-7 w-auto" />
    </Link>
  );
});

Logo.displayName = "Logo";

export default Logo;
