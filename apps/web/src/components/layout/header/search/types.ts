import type { LucideProps } from "lucide-react";
import type React from "react";

export type CommandLinkItem = {
  title: string;
  href: string;
  icon?: React.ComponentType<LucideProps>;
  iconImage?: string;
  keywords?: string[];
  openInNewTab?: boolean;
};

export type CommandKind = "command" | "page" | "link";
