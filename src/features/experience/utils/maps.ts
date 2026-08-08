import AndroidIcon from "../icons/android-icon";
import AppWindowIcon from "../icons/app-window-icon";
import DriverIcon from "../icons/driver-icon";
import ForkliftIcon from "../icons/forklift-icon";
import FrontendIcon from "../icons/frontend-icon";
import GraduateIcon from "../icons/graduate-icon";
import GraduationCapIcon from "../icons/graduation-cap-icon";
import MarketingIcon from "../icons/marketing-icon";
import PaletteIcon from "../icons/palette-icon";
import ServerIcon from "../icons/server-icon";
import SparklesIcon from "../icons/sparkles-icon";
import TerminalIcon from "../icons/terminal-icon";
import WorkerIcon from "../icons/worker-icon";
import { DE, MN, PH, US } from "country-flag-icons/react/3x2";
import type { ComponentType, HTMLAttributes, ReactNode } from "react";

export const iconMap: Record<string, ComponentType | ReactNode> = {
  AndroidIcon,
  AppWindowIcon,
  DriverIcon,
  ForkliftIcon,
  FrontendIcon,
  GraduateIcon,
  GraduationCapIcon,
  MarketingIcon,
  PaletteIcon,
  ServerIcon,
  SparklesIcon,
  TerminalIcon,
  WorkerIcon,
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
