import Link from "next/link";
import { ArrowRightIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface SeeAllLinkProps {
  href: string;
  children: React.ReactNode;
  className?: string;
}

/**
 * A right-aligned "see all" link rendered as a button, used to link a
 * truncated home-page grid to its full listing page.
 */
export default function SeeAllLink({
  href,
  children,
  className,
}: SeeAllLinkProps) {
  return (
    <div className={cn("flex justify-end pt-2", className)}>
      <Button
        asChild
        variant="outline"
        size="sm"
        className="group bg-accent shadow-md hover:bg-accent/80"
      >
        <Link href={href}>
          {children}
          <span className="sr-only"> — open the full list</span>
          <ArrowRightIcon
            aria-hidden
            className="size-3 transition-transform duration-300 group-hover:translate-x-1"
          />
        </Link>
      </Button>
    </div>
  );
}
