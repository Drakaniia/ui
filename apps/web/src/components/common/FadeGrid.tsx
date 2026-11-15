import { useId } from "react";
import { cn } from "@/lib/utils";

interface FadeGridProps {
  /** Base id for the SVG pattern/mask/gradient ids. Auto-generated per instance when omitted. */
  gridId?: string;
  /** Tailwind mask class applied to the svg, e.g. "mask-[radial-gradient(...)]". */
  maskClassName?: string;
  /** Extra classes for the svg element. */
  className?: string;
}

/**
 * Decorative 40x40 grid pattern that fades out via a mask.
 * Used behind section/page titles to match the site's grid aesthetic.
 */
export default function FadeGrid({
  gridId,
  maskClassName = "mask-[radial-gradient(circle_at_50%_0,black,transparent_80%)]",
  className,
}: FadeGridProps) {
  // Unique fallback id per instance — avoids duplicate SVG defs when the
  // same component renders multiple times (e.g. three <Title> on the home page).
  const fallbackId = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const id = gridId ?? fallbackId;

  return (
    <svg
      aria-hidden="true"
      className={cn("absolute inset-0 z-0 h-full", maskClassName, className)}
      width="100%"
      height="100%"
    >
      <defs>
        <linearGradient
          id={`${id}-fade`}
          x1="0"
          y1="0"
          x2="0"
          y2="2"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0" stopColor="black" />
          <stop offset="1" stopColor="white" />
        </linearGradient>
        <mask id={`${id}-mask`}>
          <rect width="100%" height="100%" fill={`url(#${id}-fade)`} />
        </mask>
        <pattern
          id={id}
          x="0"
          y="0"
          width="40"
          height="40"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M 40 0 L 0 0 0 40"
            stroke="currentColor"
            fill="transparent"
            strokeWidth="2"
          ></path>
        </pattern>
      </defs>
      <rect
        fill={`url(#${id})`}
        width="100%"
        height="100%"
        mask={`url(#${id}-mask)`}
      ></rect>
    </svg>
  );
}
