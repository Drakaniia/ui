"use client";

import { Button } from "@/components/ui/button";
import { IconSwap, IconSwapItem } from "@/components/icon-swap";
import { META_THEME_COLORS } from "@/lib/config";
import { useMetaColor } from "@/hooks/useMetaColor";
import { MoonIcon, SunIcon } from "lucide-react";
import { motion } from "motion/react";
import { useTheme } from "next-themes";
import { useCallback } from "react";

interface ThemeToggleProps {
  /**
   * When false (mobile), the theme switch skips the View Transition so only
   * the icon-swap animation plays — a smooth theme change like chanhdai's
   * theme-switcher. Desktop keeps the polygon-gradient reveal (see base.css).
   */
  polygonEffect?: boolean;
}

const ThemeToggle = ({ polygonEffect = true }: ThemeToggleProps) => {
  const { resolvedTheme, setTheme } = useTheme();

  const { setMetaColor } = useMetaColor();

  const switchTheme = useCallback(() => {
    const newTheme = resolvedTheme === "dark" ? "light" : "dark";
    const newMetaColor =
      resolvedTheme === "dark"
        ? META_THEME_COLORS.light
        : META_THEME_COLORS.dark;

    const applyTheme = () => {
      setTheme(newTheme);
      setMetaColor(newMetaColor);
    };

    // Wrap the theme switch in a View Transition so the polygon-gradient
    // reveal (see base.css) plays when the browser supports it. On mobile we
    // skip it so the theme just changes smoothly with the icon animation.
    if (!polygonEffect || !document.startViewTransition) {
      applyTheme();
      return;
    }

    document.startViewTransition(applyTheme);
  }, [polygonEffect, resolvedTheme, setTheme, setMetaColor]);

  return (
    <Button
      variant="ghost"
      size="icon-sm"
      onClick={switchTheme}
      className="relative text-foreground"
    >
      <IconSwap>
        <IconSwapItem
          key={resolvedTheme === "dark" ? "moon" : "sun"}
          as={motion.span}
        >
          {resolvedTheme === "dark" ? (
            <MoonIcon className="size-4" />
          ) : (
            <SunIcon className="size-4" />
          )}
        </IconSwapItem>
      </IconSwap>
      <span className="sr-only">Theme Toggle</span>
    </Button>
  );
};

export default ThemeToggle;
