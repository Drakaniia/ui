"use client";

import MobileSubNav from "./MobileSubNav";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Popover, PopoverTrigger } from "@/components/ui/popover";
import { IconSwap, IconSwapItem } from "@/components/icon-swap";
import { NAVIGATION_LINKS } from "@/lib/config";
import * as PopoverPrimitive from "@radix-ui/react-popover";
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
              "group relative touch-manipulation border-none before:absolute before:-inset-x-2 before:-top-8 before:-bottom-1 active:scale-none aria-expanded:bg-accent",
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
        </PopoverTrigger>{" "}
        <PopoverPrimitive.Portal>
          <PopoverPrimitive.Content
            className="t-dropdown z-50 w-72 rounded-xl border bg-popover p-1 text-popover-foreground shadow-md outline-hidden"
            side="bottom"
            align="start"
            sideOffset={8}
          >
            <ScrollArea className="max-h-[70vh]">
              <div className="flex flex-col">
                {NAVIGATION_LINKS.map((menuItem) => {
                  const isActive = activePath === menuItem.href;
                  return menuItem.href === "/about" &&
                    menuItem.subNavigationLinks ? (
                    <Accordion key={menuItem.href} type="single" collapsible>
                      <AccordionItem
                        value={menuItem.href}
                        className="border-none"
                      >
                        <AccordionTrigger
                          className={cn(
                            "rounded-lg px-3 py-1.5 text-base aria-[current=page]:bg-accent",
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
                        "rounded-lg px-3 py-1.5 text-base aria-[current=page]:bg-accent",
                      )}
                      onClick={() => handleNavigation()}
                    >
                      {menuItem.label}
                    </Link>
                  );
                })}
              </div>
            </ScrollArea>
          </PopoverPrimitive.Content>
        </PopoverPrimitive.Portal>
      </Popover>
    );
  },
);

MenuToggle.displayName = "MenuToggle";

export default MenuToggle;
