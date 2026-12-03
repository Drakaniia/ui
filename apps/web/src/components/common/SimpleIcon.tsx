"use client";

import type { ImgHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export type SimpleIconProps = ImgHTMLAttributes<HTMLImageElement> & {
  slug: string;
  size?: number | string;
};

/**
 * Brand colours that are black (or near-black). In dark mode they would
 * disappear, so their rendered colour is inverted to white instead — the
 * same treatment GitHub/Vercel/Next.js get on dark surfaces everywhere.
 */
const DARK_INVERT_SLUGS = new Set([
  "amazonwebservices",
  "circleci",
  "cursor",
  "expo",
  "express",
  "github",
  "gradle",
  "nextdotjs",
  "openai",
  "openjdk",
  "posthog",
  "prisma",
  "radixui",
  "render",
  "shadcnui",
  "sqlite",
  "vercel",
]);

/**
 * Renders a brand icon from the self-hosted copy in /public/icons.
 * Stale grey by default; full brand color on hover.
 * Falls back gracefully: hides the image if the file is missing.
 *
 * Icons are vendored from simple-icons; a few brands simple-icons doesn't
 * ship (OpenAI, Pinecone, OpenPanel, CLI/TUI) use custom local glyphs in
 * the same format. Serving them same-origin avoids third-party requests,
 * TLS failures and console 404s.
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
      src={`/icons/${slug}.svg`}
      alt=""
      className={cn(
        "inline-block align-middle transition-[filter] duration-200",
        "grayscale group-hover:grayscale-0",
        DARK_INVERT_SLUGS.has(slug) && "dark:invert",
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
