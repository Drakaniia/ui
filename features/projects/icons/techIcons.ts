import {
  AndroidIcon,
  CssIcon,
  EclipseIcon,
  FirebaseIcon,
  HtmlIcon,
  IllustratorIcon,
  JavaIcon,
  JavaScriptIcon,
  JQueryIcon,
  KotlinIcon,
  NextIcon,
  PhotoshopIcon,
  ReactLogoIcon,
  TailwindIcon,
  TypeScriptIcon,
  type IconComponent,
} from "@/components/common/BrandIcons";
import { TechStackIcon } from "@/components/common/Icons";
import { createElement } from "react";

/**
 * Mapping of technology names to their corresponding icon components.
 * Normalizes technology names by converting to lowercase and removing spaces.
 */
const GenericTechIcon: IconComponent = (props) =>
  createElement(TechStackIcon, props);

const TECH_ICON_MAP: Record<string, IconComponent> = {
  android: AndroidIcon,
  "next.js": NextIcon,
  nextjs: NextIcon,
  react: ReactLogoIcon,
  typescript: TypeScriptIcon,
  tailwindcss: TailwindIcon,
  tailwind: TailwindIcon,
  html: HtmlIcon,
  css: CssIcon,
  javascript: JavaScriptIcon,
  firebase: FirebaseIcon,
  jquery: JQueryIcon,
  adobephotoshop: PhotoshopIcon,
  photoshop: PhotoshopIcon,
  adobeillustrator: IllustratorIcon,
  illustrator: IllustratorIcon,
  eclipseide: EclipseIcon,
  eclipse: EclipseIcon,
  kotlin: KotlinIcon,
  java: JavaIcon,
};

/**
 * Normalizes a technology name for icon lookup.
 * Converts to lowercase and removes all whitespace.
 */
const normalizeTechName = (tech: string): string => {
  return tech.toLowerCase().replace(/\s+/g, "");
};

/**
 * Returns the appropriate icon component for a given technology.
 * Falls back to a generic TechStackIcon if no specific icon is found.
 *
 * @param tech - The technology name (e.g., "React", "Next.js", "TypeScript")
 * @returns The corresponding icon component
 */
export const getTechIcon = (tech: string): IconComponent => {
  const normalizedTech = normalizeTechName(tech);
  return TECH_ICON_MAP[normalizedTech] ?? GenericTechIcon;
};

/**
 * Checks if a specific icon exists for the given technology.
 *
 * @param tech - The technology name
 * @returns true if a specific icon exists, false otherwise
 */
export const hasTechIcon = (tech: string): boolean => {
  const normalizedTech = normalizeTechName(tech);
  return normalizedTech in TECH_ICON_MAP;
};

/**
 * Returns a list of all supported technology names.
 */
export const getSupportedTechnologies = (): string[] => {
  return Object.keys(TECH_ICON_MAP);
};
