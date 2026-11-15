import AppWindowIcon from "../icons/app-window-icon";
import GraduationCapIcon from "../icons/graduation-cap-icon";
import PaletteIcon from "../icons/palette-icon";
import SparklesIcon from "../icons/sparkles-icon";
import TerminalIcon from "../icons/terminal-icon";
import { DE, MN, PH, US } from "country-flag-icons/react/3x2";
import type { ComponentType, HTMLAttributes, ReactNode } from "react";

export const iconMap: Record<string, ComponentType | ReactNode> = {
  AppWindowIcon,
  GraduationCapIcon,
  PaletteIcon,
  SparklesIcon,
  TerminalIcon,
};

export const countryMap: Record<
  string,
  ComponentType<HTMLAttributes<HTMLElement>>
> = {
  US,
  DE,
  MN,
  PH,
};
