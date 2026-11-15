"use client";

import { useCallback, useMemo } from "react";
import { motion, useReducedMotion } from "motion/react";
import type { Easing, Variants } from "motion/react";

import { cn } from "@/lib/utils";

type Hinge = "top" | "bottom" | "left" | "right";

type HingeConfig = {
  /** CSS transform-origin where the fold is anchored. */
  origin: string;
  rotateX: number;
  rotateY: number;
  /** Gradient overlaid on the piece to suggest the fold crease. */
  crease: string;
};

const HINGES: Record<Hinge, HingeConfig> = {
  top: {
    origin: "50% 0%",
    rotateX: -92,
    rotateY: 0,
    crease:
      "linear-gradient(180deg, rgba(0, 0, 0, 0.45) 0%, rgba(0, 0, 0, 0) 65%)",
  },
  bottom: {
    origin: "50% 100%",
    rotateX: 92,
    rotateY: 0,
    crease:
      "linear-gradient(0deg, rgba(0, 0, 0, 0.45) 0%, rgba(0, 0, 0, 0) 65%)",
  },
  left: {
    origin: "0% 50%",
    rotateX: 0,
    rotateY: 92,
    crease:
      "linear-gradient(90deg, rgba(0, 0, 0, 0.45) 0%, rgba(0, 0, 0, 0) 65%)",
  },
  right: {
    origin: "100% 50%",
    rotateX: 0,
    rotateY: -92,
    crease:
      "linear-gradient(270deg, rgba(0, 0, 0, 0.45) 0%, rgba(0, 0, 0, 0) 65%)",
  },
};

type MotionElement =
  | typeof motion.h1
  | typeof motion.h2
  | typeof motion.h3
  | typeof motion.p
  | typeof motion.span;

export type FoldTextProps = {
  /** Text to fold in, split per character. */
  text: string;
  /** Motion element to render. @defaultValue motion.span */
  as?: MotionElement;
  className?: string;
  /** Edge each character folds over. @defaultValue "top" */
  hinge?: Hinge;
  /** Per-character fold duration in seconds. @defaultValue 0.65 */
  duration?: number;
  /** Delay in seconds between each character. @defaultValue 0.045 */
  stagger?: number;
  /** Delay in seconds before the first character folds. @defaultValue 0 */
  delay?: number;
  /** Motion ease. @defaultValue [0.22, 1, 0.36, 1] */
  ease?: string | number[];
  /** Crease shading opacity while folded, clamped to 0–1. @defaultValue 0.55 */
  creaseShading?: number;
  /** Perspective for the 3D fold in pixels. @defaultValue 700 */
  perspective?: number;
  /**
   * Sweep a light shimmer across the text once it folds in. Each character
   * briefly flashes to `shimmerHighlightColor` in sequence, then settles back
   * to `shimmerColor`. Disabled automatically under reduced motion.
   * @defaultValue false
   */
  shimmer?: boolean;
  /** Resting color of each character while shimmering. @defaultValue "var(--muted-foreground)" */
  shimmerColor?: string;
  /** Color the shimmer flashes to. @defaultValue "var(--foreground)" */
  shimmerHighlightColor?: string;
};

/**
 * FoldText — per-character 3D fold-in entrance, adapted from React Bits'
 * GSAP-based FoldText but reimplemented with `motion` (already a project
 * dependency) so no extra animation library is required.
 */
export function FoldText({
  as: Component = motion.span,
  text,
  className,
  hinge = "top",
  duration = 0.65,
  stagger = 0.045,
  delay = 0,
  ease = [0.22, 1, 0.36, 1],
  creaseShading = 0.55,
  perspective = 700,
  shimmer = false,
  shimmerColor = "var(--muted-foreground)",
  shimmerHighlightColor = "var(--foreground)",
}: FoldTextProps) {
  const shouldReduceMotion = useReducedMotion();
  const cfg = HINGES[hinge];
  const crease = Math.min(1, Math.max(0, creaseShading));

  const container = useMemo<Variants>(
    () => ({
      hidden: {},
      show: {
        transition: {
          staggerChildren: shouldReduceMotion ? 0 : stagger,
          delayChildren: delay,
        },
      },
    }),
    [shouldReduceMotion, stagger, delay],
  );

  const piece = useMemo<Variants>(
    () => ({
      hidden: {
        opacity: 0,
        rotateX: cfg.rotateX,
        rotateY: cfg.rotateY,
        "--fold-crease": crease,
      },
      show: {
        opacity: 1,
        rotateX: 0,
        rotateY: 0,
        "--fold-crease": 0,
        transition: {
          duration: shouldReduceMotion ? 0.2 : duration,
          // The public prop accepts any string for flexibility, but motion's
          // Easing type is a narrower union of named easings / bezier tuples.
          ease: ease as Easing,
        },
      },
    }),
    [cfg, crease, shouldReduceMotion, duration, ease],
  );

  const chars = useMemo(() => Array.from(text), [text]);

  const createCharVariants = useCallback(
    (charIndex: number): Variants => {
      if (!shimmer || shouldReduceMotion) return piece;

      return {
        hidden: {
          ...piece.hidden,
          color: shimmerColor,
        },
        show: {
          opacity: 1,
          rotateX: 0,
          rotateY: 0,
          "--fold-crease": 0,
          color: [shimmerColor, shimmerHighlightColor, shimmerColor],
          transition: {
            duration: shouldReduceMotion ? 0.2 : duration,
            ease: ease as Easing,
            color: {
              duration,
              repeat: Infinity,
              repeatType: "loop",
              repeatDelay: text.length * 0.05,
              delay: (charIndex * duration) / text.length,
              ease: "easeInOut",
            },
          },
        },
      };
    },
    [
      piece,
      shimmer,
      shouldReduceMotion,
      duration,
      ease,
      shimmerColor,
      shimmerHighlightColor,
      text.length,
    ],
  );

  return (
    <Component
      className={cn(className, shimmer && "select-none")}
      initial="hidden"
      animate="show"
      variants={container}
    >
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {chars.map((char, index) =>
          char === " " ? (
            // A real (breakable) space so the heading can still wrap on narrow
            // screens. Spaces carry no glyph, so skipping their fold is free.
            <span key={`space-${index}`}> </span>
          ) : (
            <span
              key={`char-${index}`}
              className="inline-block"
              style={{ perspective }}
            >
              <motion.span
                className="fold-text-piece"
                variants={createCharVariants(index)}
                style={
                  {
                    transformOrigin: cfg.origin,
                    "--fold-crease-bg": cfg.crease,
                  } as React.CSSProperties
                }
              >
                {char}
              </motion.span>
            </span>
          ),
        )}
      </span>
    </Component>
  );
}
