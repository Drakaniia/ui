import type { LucideProps } from "lucide-react";
import type React from "react";
import { NAVIGATION_LINKS, SOCIAL_LINKS } from "@/lib/config";
import type { CommandKind, CommandLinkItem } from "./types";

// --- Constants ---

// Flatten navigation links for the command menu
export const MENU_LINKS: CommandLinkItem[] = NAVIGATION_LINKS.flatMap(
  (link) => {
    const mainLink: CommandLinkItem = {
      title: link.label,
      href: link.href,
      icon: link.icon as React.ComponentType<LucideProps>,
    };

    if (link.subNavigationLinks?.length) {
      return link.subNavigationLinks.map((sub) => ({
        title: sub.label,
        href: sub.href,
        icon: sub.icon,
      }));
    }

    return [mainLink];
  },
);

// Prepare social links for the command menu
export const SOCIAL_COMMAND_LINKS: CommandLinkItem[] = SOCIAL_LINKS.map(
  (link) => ({
    title: link.label,
    href: link.href,
    icon: link.icon as React.ComponentType<LucideProps>,
    openInNewTab: true,
  }),
);

// Map command titles to their "kind" (e.g. "page", "link", "command")
export const COMMAND_META_MAP = new Map<string, { commandKind: CommandKind }>();

COMMAND_META_MAP.set("light", { commandKind: "command" });
COMMAND_META_MAP.set("dark", { commandKind: "command" });
COMMAND_META_MAP.set("auto", { commandKind: "command" });

SOCIAL_COMMAND_LINKS.forEach((item) => {
  COMMAND_META_MAP.set(item.title.toLowerCase(), { commandKind: "link" });
});

export const ENTER_ACTION_LABELS: Record<CommandKind, string> = {
  command: "Run Command",
  page: "Go to Page",
  link: "Open Link",
};
