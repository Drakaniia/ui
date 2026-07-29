"use client";

import { Button } from "@/components/ui/button";
import { META_THEME_COLORS } from "@/lib/config";
import { useMetaColor } from "@/hooks/useMetaColor";
import { MoonIcon, SunIcon } from "lucide-react";
import { useTheme } from "next-themes";
import { useCallback } from "react";

const ThemeToggle = () => {
  const { resolvedTheme, setTheme } = useTheme();

  const { setMetaColor } = useMetaColor();

  const switchTheme = useCallback(() => {
    const newTheme = resolvedTheme === "dark" ? "light" : "dark";
    setTheme(newTheme);
    setMetaColor(
      resolvedTheme === "dark"
        ? META_THEME_COLORS.light
        : META_THEME_COLORS.dark,
    );
  }, [resolvedTheme, setTheme, setMetaColor]);

  return (
    <Button
      variant="ghost"
      size="icon-sm"
      onClick={switchTheme}
      className="text-foreground"
    >
      <MoonIcon className="hidden size-4 dark:block" />
      <SunIcon className="size-4 dark:hidden" />
      <span className="sr-only">Theme Toggle</span>
    </Button>
  );
};

export default ThemeToggle;
