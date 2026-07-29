"use client";

import GithubButton from "@/components/layout/header/Github";
import LogoButton from "@/components/layout/header/Logo";
import SearchButton from "@/components/layout/header/Search";
import ThemeToggle from "@/components/layout/header/ThemeToggle";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu";
import { NAVIGATION_LINKS } from "@/lib/config";
import { cn } from "@/lib/utils";
import type { FC } from "react";
import React, { memo, useCallback } from "react";
import AboutMenu from "./about/AboutMenu";
interface Props {
  activePath: string;
}

// Reusable styles - matching chanhdai.com minimal nav style
const navBase = "text-sm font-medium tracking-wide text-muted-foreground transition-[color] hover:text-foreground aria-[current=page]:text-foreground";

const navigationComponents: Record<string, React.ComponentType> = {
  About: AboutMenu,
};

const Desktop: FC<Props> = memo(({ activePath }) => {
  const isActive = useCallback(
    (path: string) => {
      if (path === "/") return activePath === "/";
      if (path === "/blog") return activePath.startsWith("/blog");
      if (path === "/about") {
        return ["/about", "/experience", "/education"].some((p) =>
          activePath.startsWith(p),
        );
      }

      return activePath === path;
    },
    [activePath],
  );

  const renderNavigationItem = useCallback(
    (link: (typeof NAVIGATION_LINKS)[0]) => {
      const isDropdown =
        link.subNavigationLinks && link.subNavigationLinks.length > 0;

      if (isDropdown) {
        return (
          <NavigationMenuItem key={link.href}>
            <NavigationMenuTrigger
              aria-current={isActive(link.href) ? "page" : undefined}
              className={cn(navBase, "cursor-pointer", "data-[state=open]:text-foreground")}
            >
              {link.label}
            </NavigationMenuTrigger>
            <NavigationMenuContent>
              {(() => {
                const NavContent = navigationComponents[link.label];
                return NavContent ? <NavContent /> : null;
              })()}
            </NavigationMenuContent>
          </NavigationMenuItem>
        );
      }

      return (
        <NavigationMenuItem key={link.href}>
          <NavigationMenuLink
            href={link.href}
            aria-current={isActive(link.href) ? "page" : undefined}
            className={cn(navBase)}
          >
            {link.label}
          </NavigationMenuLink>
        </NavigationMenuItem>
      );
    },
    [isActive],
  );

  return (
    <NavigationMenu className="mx-auto hidden w-full md:flex" delayDuration={0}>
      <div className="flex w-full items-center justify-between gap-2">
        <div className="flex items-center gap-4">
          <LogoButton />
          <NavigationMenuList
            className="flex items-center gap-4"
            aria-label="Main navigation"
          >
            {NAVIGATION_LINKS.map(renderNavigationItem)}
          </NavigationMenuList>
        </div>

        <div className="flex items-center gap-1.5">
          <SearchButton />
          <GithubButton />
          <ThemeToggle />
        </div>
      </div>
    </NavigationMenu>
  );
});

Desktop.displayName = "Desktop";

export default Desktop;
