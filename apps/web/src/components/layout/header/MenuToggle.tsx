"use client";

import MobileSubNav from "./MobileSubNav";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@drakaniia/ui/accordion";
import { Button } from "@drakaniia/ui/button";
import { Popover, PopoverTrigger } from "@drakaniia/ui/popover";
import { IconSwap, IconSwapItem } from "@/components/icon-swap";
import { NAVIGATION_LINKS } from "@/lib/config";
import { Popover as PopoverPrimitive } from "radix-ui";
import { MenuIcon, XIcon } from "lucide-react";
import { motion } from "motion/react";
import { cn } from "@/lib/utils";
import Link from "next/link";
import type { FC } from "react";
import React, { memo, useCallback } from "react";

interface Props {
  currentPath: string;
  className?: string;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
}

const extractActivePath = (path: string): string => {
  return path.split("/")[1] ? `/${path.split("/")[1]}` : path;
};

const MenuToggle: FC<Props> = memo(
  ({ currentPath, className, isOpen, onOpenChange }) => {
    const activePath = extractActivePath(currentPath);

    const [isLoading, setIsLoading] = React.useState(false);

    const handleOpenChange = useCallback(
      (open: boolean) => {
        onOpenChange(open);
      },
      [onOpenChange],
    );

    const handleNavigation = useCallback(() => {
      setIsLoading(true);
      onOpenChange(false);
      setTimeout(() => setIsLoading(false), 300);
    }, [onOpenChange]);

    return (
      <Popover open={isOpen} onOpenChange={handleOpenChange} modal>
        <PopoverTrigger asChild>
          <Button
            variant="ghost"
            size="icon-sm"
            className={cn(
              "group -ml-2 size-11 touch-manipulation aria-expanded:bg-accent",
              className,
            )}
            aria-label={isOpen ? "Close menu" : "Open menu"}
            aria-expanded={isOpen}
          >
            {/* Hamburger ↔ close icon swap (transitions.dev icon-swap). */}
            <IconSwap>
              <IconSwapItem key={isOpen ? "close" : "menu"} as={motion.span}>
                {isOpen ? (
                  <XIcon className="size-4" />
                ) : (
                  <MenuIcon className="size-4" />
                )}
              </IconSwapItem>
            </IconSwap>
          </Button>
        </PopoverTrigger>
        <PopoverPrimitive.Portal>
          <PopoverPrimitive.Content
            aria-label="Site navigation"
            collisionPadding={12}
            className="t-dropdown z-[110] max-h-(--radix-popover-content-available-height) w-[min(22rem,calc(100vw-1.5rem))] overflow-y-auto overscroll-contain rounded-xl border border-edge bg-popover p-2 text-popover-foreground shadow-lg outline-hidden"
            side="bottom"
            align="start"
            sideOffset={8}
          >
            <nav aria-label="Main navigation">
              <div className="flex flex-col">
                {NAVIGATION_LINKS.map((menuItem) => {
                  const isActive = activePath === menuItem.href;
                  return menuItem.href === "/about" &&
                    menuItem.subNavigationLinks ? (
                    <Accordion
                      key={menuItem.href}
                      type="single"
                      collapsible
                      defaultValue={
                        menuItem.subNavigationLinks.some(
                          (item) => item.href === currentPath,
                        )
                          ? menuItem.href
                          : undefined
                      }
                    >
                      <AccordionItem
                        value={menuItem.href}
                        className="border-none"
                      >
                        <AccordionTrigger
                          className={cn(
                            "flex min-h-11 items-center rounded-lg px-3 py-2 text-base font-medium hover:bg-accent aria-[current=page]:bg-accent aria-[current=page]:text-link",
                          )}
                        >
                          {menuItem.label}
                        </AccordionTrigger>
                        <AccordionContent className="pb-0">
                          <ul className="flex flex-col gap-0.5 pl-2">
                            {menuItem.href === "/about" &&
                              menuItem.subNavigationLinks.map((subItem) => (
                                <li key={subItem.href}>
                                  <MobileSubNav
                                    href={subItem.href}
                                    active={currentPath === subItem.href}
                                    onClick={() => handleNavigation()}
                                    label={subItem.label ?? ""}
                                    description={subItem.description ?? ""}
                                    icon={
                                      subItem.icon
                                        ? React.createElement(subItem.icon)
                                        : null
                                    }
                                    className="flex w-full gap-2 rounded-lg px-3 py-2"
                                    isLoading={isLoading}
                                  />
                                </li>
                              ))}
                          </ul>
                        </AccordionContent>
                      </AccordionItem>
                    </Accordion>
                  ) : (
                    <Link
                      key={menuItem.href}
                      href={menuItem.href}
                      aria-current={isActive ? "page" : undefined}
                      className={cn(
                        "flex min-h-11 items-center rounded-lg px-3 py-2 text-base font-medium hover:bg-accent aria-[current=page]:bg-accent aria-[current=page]:text-link",
                      )}
                      onClick={() => handleNavigation()}
                    >
                      {menuItem.label}
                    </Link>
                  );
                })}
              </div>
            </nav>
          </PopoverPrimitive.Content>
        </PopoverPrimitive.Portal>
      </Popover>
    );
  },
);

MenuToggle.displayName = "MenuToggle";

export default MenuToggle;
