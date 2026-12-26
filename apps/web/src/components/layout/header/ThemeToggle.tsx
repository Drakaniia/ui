"use client";

import { Button } from "@drakaniia/ui/button";
import { META_THEME_COLORS } from "@/lib/config";
import { useMetaColor } from "@/hooks/useMetaColor";
import { motion } from "motion/react";
import { useTheme } from "next-themes";
import { useCallback, useId, useSyncExternalStore } from "react";

const RAY_TRANSITION = { duration: 0.18, ease: "easeOut" } as const;
const MORPH_SPRING = { type: "spring", stiffness: 320, damping: 24 } as const;

const ThemeToggle = () => {
  const { resolvedTheme, setTheme } = useTheme();
  const { setMetaColor } = useMetaColor();
  // Unique mask ID so Desktop and Mobile instances mounted together don't collide.
  const maskId = useId();

  // next-themes can't know the theme during SSR, so gate on hydration to avoid
  // a sun/moon mismatch on the first client paint.
  const isHydrated = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
  const isDark = isHydrated && resolvedTheme === "dark";

  const switchTheme = useCallback(() => {
    const newTheme = isDark ? "light" : "dark";
    const newMetaColor = isDark
      ? META_THEME_COLORS.light
      : META_THEME_COLORS.dark;

    const applyTheme = () => {
      setTheme(newTheme);
      setMetaColor(newMetaColor);
    };

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (!document.startViewTransition || reduceMotion) {
      applyTheme();
      return;
    }

    document.startViewTransition(applyTheme);
  }, [isDark, setTheme, setMetaColor]);

  return (
    <Button
      variant="ghost"
      size="icon-sm"
      onClick={switchTheme}
      className="relative size-11 text-foreground md:size-9"
    >
      <motion.svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="size-4"
        aria-hidden="true"
        initial={false}
        animate={{ rotate: isDark ? 40 : 90 }}
        transition={MORPH_SPRING}
      >
        <mask id={maskId}>
          <rect x="0" y="0" width="24" height="24" fill="white" />
          <motion.circle
            r="9"
            fill="black"
            initial={false}
            animate={{ cx: isDark ? 12 : 30, cy: isDark ? 4 : 0 }}
            transition={MORPH_SPRING}
          />
        </mask>
        <motion.circle
          cx="12"
          cy="12"
          fill="currentColor"
          stroke="none"
          mask={`url(#${maskId})`}
          initial={false}
          animate={{ r: isDark ? 9 : 5 }}
          transition={MORPH_SPRING}
        />
        <motion.g
          stroke="currentColor"
          initial={false}
          animate={{ opacity: isDark ? 0 : 1, scale: isDark ? 0.4 : 1 }}
          transition={RAY_TRANSITION}
          style={{ transformOrigin: "12px 12px" }}
        >
          <line x1="12" y1="1" x2="12" y2="3" />
          <line x1="12" y1="21" x2="12" y2="23" />
          <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
          <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
          <line x1="1" y1="12" x2="3" y2="12" />
          <line x1="21" y1="12" x2="23" y2="12" />
          <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
          <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
        </motion.g>
      </motion.svg>
      <span className="sr-only">
        {isDark ? "Switch to light mode" : "Switch to dark mode"}
      </span>
    </Button>
  );
};

export default ThemeToggle;
