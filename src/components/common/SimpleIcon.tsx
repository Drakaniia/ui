"use client";

import type { ImgHTMLAttributes } from "react";
import { cn } from "@/lib/ui/cn";

export type SimpleIconProps = ImgHTMLAttributes<HTMLImageElement> & {
  slug: string;
  size?: number | string;
};

/**
 * Renders a brand icon from the simpleicons.org CDN.
 * Stale grey by default; full brand color on hover.
 * Falls back gracefully: hides the image if the CDN fails to load.
 *
 * @example
 * <SimpleIcon slug="vue" size="1.25rem" />
 * <SimpleIcon slug="nextdotjs" className="size-5" />
 */
export function SimpleIcon({
  slug,
  className,
  size = "1em",
  style,
  ...props
}: SimpleIconProps) {
  return (
    <img
      src={`https://cdn.simpleicons.org/${slug}`}
      alt=""
      className={cn(
        "inline-block align-middle transition-[filter] duration-200",
        "grayscale group-hover:grayscale-0",
        className,
      )}
      style={{ width: size, height: size, ...style }}
      loading="lazy"
      onError={(e) => {
        (e.target as HTMLImageElement).style.display = "none";
      }}
      {...props}
    />
  );
}
