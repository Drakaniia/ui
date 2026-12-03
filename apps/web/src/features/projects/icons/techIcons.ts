import {
  SimpleIcon,
  type SimpleIconProps,
} from "@/components/common/SimpleIcon";
import { createElement, type FC } from "react";

/**
 * Normalizes a technology name for slug lookup.
 * Converts to lowercase and removes all whitespace.
 */
const normalizeTechName = (tech: string): string => {
  return tech.toLowerCase().replace(/\s+/g, "");
};

/**
 * Maps normalized tech names to icon slugs where the display name and the
 * icon file don't match — either because simpleicons uses a different slug
 * or because the icon is a custom local glyph in /public/icons.
 */
const TECH_TO_SLUG: Record<string, string> = {
  "next.js": "nextdotjs",
  nextjs: "nextdotjs",
  html: "html5",
  css: "css3",
  sveltekit: "svelte",
  androidsdk: "android",
  d1: "sqlite", // Cloudflare D1 is SQLite-compatible; no D1 icon on simpleicons
  vue: "vuedotjs", // simpleicons names it "vuedotjs", not "vue" — prevents CDN 404s
  nuxt: "nuxtdotjs",
  esp32: "espressif", // no ESP32 slug on simpleicons; Espressif is the maker
  "c++": "cplusplus", // normalize("C++") keeps the pluses — invalid icon path
  "c#": "csharp", // normalize("C#") keeps the hash — invalid icon path
  "node.js": "nodedotjs", // normalize("Node.js") keeps the dot — invalid CDN path
  cli: "terminal", // custom terminal glyph — CLI/TUI aren't brands on simpleicons
  tui: "terminal", // same glyph: a TUI is a terminal UI
  java: "openjdk", // simpleicons dropped the Java mark; OpenJDK is its stand-in
  maplibregl: "maplibre",
};

/**
 * Techs with no icon in /public/icons (simpleicons ships none). Rendering
 * nothing for these avoids a 404 request per card.
 */
const NO_ICON = new Set(["zustand", "libgdx", "photoimpact"]);

/**
 * Converts a display tech name to a simpleicons CDN slug.
 */
const toSimpleIconSlug = (tech: string): string => {
  const normalized = normalizeTechName(tech);
  return TECH_TO_SLUG[normalized] ?? normalized;
};

export type TechIconComponent = FC<Omit<SimpleIconProps, "slug">>;

/**
 * Returns a component that renders the tech icon from the self-hosted
 * copy in /public/icons (vendored from simple-icons).
 *
 * @param tech - The technology name (e.g., "React", "Next.js", "TypeScript")
 * @returns A React component rendering the brand icon
 */
export function getTechIcon(tech: string): TechIconComponent {
  const slug = toSimpleIconSlug(tech);
  const TechIcon: TechIconComponent = (props) =>
    NO_ICON.has(slug) ? null : createElement(SimpleIcon, { slug, ...props });
  TechIcon.displayName = `TechIcon(${slug})`;
  return TechIcon;
}

/**
 * Always returns true — the simpleicons CDN covers virtually all tech brands.
 */
export const hasTechIcon = (): boolean => true;

/**
 * Returns the simpleicons CDN slug for a given technology name.
 */
export const getTechSlug = (tech: string): string => toSimpleIconSlug(tech);
