"use client";

import { cn } from "@/lib/utils";
import Image from "next/image";
import Link from "next/link";
import { memo } from "react";

// Logo - compact mark style matching chanhdai.com
const Logo = memo(({ className }: { className?: string }) => {
  return (
    <Link
      className={cn("flex shrink-0 items-center", className)}
      href="/"
      aria-label="Go to homepage"
    >
      <div className="relative size-7 shrink-0 overflow-hidden rounded-full">
        <Image
          src="/images/logo.png"
          alt="HireTim logo"
          className="size-full object-cover"
          width={48}
          height={48}
          priority
        />
      </div>
    </Link>
  );
});

Logo.displayName = "Logo";

export default Logo;
