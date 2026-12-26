"use client";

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
} from "@drakaniia/ui/navigation-menu";
import { NAVIGATION_LINKS } from "@/lib/config";
import { cn } from "@/lib/utils";
import Link from "next/link";
import type { FC } from "react";
import React, { memo, useCallback } from "react";
import AboutMenu from "./about/AboutMenu";
interface Props {
  activePath: string;
}

const navBase =
  "relative inline-flex h-10 items-center justify-center rounded-md px-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground aria-[current=page]:text-foreground aria-[current=page]:after:absolute aria-[current=page]:after:inset-x-3 aria-[current=page]:after:bottom-0 aria-[current=page]:after:h-0.5 aria-[current=page]:after:bg-brand-red";

const navigationComponents: Record<string, React.ComponentType> = {
  About: AboutMenu,
};

const Desktop: FC<Props> = memo(({ activePath }) => {
  const isActive = useCallback(
    (path: string) => {
      if (path === "/") return activePath === "/";
      if (path === "/blog" || path === "/projects") {
        return activePath === path || activePath.startsWith(path + "/");
      }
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
              className={cn(
                navBase,
                "cursor-pointer",
                "data-[state=open]:text-foreground",
              )}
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
          <NavigationMenuLink asChild>
            <Link
              href={link.href}
              aria-current={isActive(link.href) ? "page" : undefined}
              className={cn(navBase)}
            >
              {link.label}
            </Link>
          </NavigationMenuLink>
        </NavigationMenuItem>
      );
    },
    [isActive],
  );

  return (
    <NavigationMenu
      className="mx-auto hidden w-full max-w-none md:flex"
      delayDuration={0}
    >
      <div className="flex w-full items-center justify-between gap-2">
        <div className="flex items-center gap-6">
          <LogoButton />
          <NavigationMenuList
            className="flex items-center gap-1"
            aria-label="Main navigation"
          >
            {NAVIGATION_LINKS.map(renderNavigationItem)}
          </NavigationMenuList>
        </div>

        <div className="flex items-center gap-1.5">
          <SearchButton />
          <ThemeToggle />
        </div>
      </div>
    </NavigationMenu>
  );
});

Desktop.displayName = "Desktop";

export default Desktop;
