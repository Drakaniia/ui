"use client";

import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "motion/react";
import { cn } from "@/lib/utils";

// ── Static Wordmark ─────────────────────────────────────────────────────

/**
 * AlistairWordmark — pixel-art "ALISTAIR" wordmark.
 * Same approach as chanhdai.com's chanhdai-wordmark.tsx.
 *
 * Grid: 32×32px cells, viewBox matches content: 8 chars × 5 cols +
 * 7 gaps × 1 col = 47 cols × 32px = 1504px wide
 */
export function AlistairWordmark(props: React.ComponentProps<"svg">) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 1504 256"
      aria-hidden
      {...props}
    >
      <path fill="currentColor" d={WORDMARK_PATH} />
    </svg>
  );
}

/**
 * Returns the raw SVG markup for the wordmark (e.g. for OG images).
 */
export function getAlistairWordmarkSVG(): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 1504 256"><path fill="currentColor" d="${WORDMARK_PATH}"/></svg>`;
}

// ── Interactive Footer Wordmark ──────────────────────────────────────────

const VIEWBOX_WIDTH = 1504; // 47 cols × 32px

/**
 * InteractiveAlistairWordmark — full-width wordmark with a mouse-follow
 * gradient effect. Same technique as chanhdai.com's
 * SiteFooterInteractiveLogotype.
 */
export function InteractiveAlistairWordmark({
  className,
}: {
  className?: string;
}) {
  const shouldReduceMotion = useReducedMotion();

  const gradientX1Raw = useMotionValue(0.5);
  const gradientX1 = useSpring(
    useTransform(gradientX1Raw, [0, 1], [0, VIEWBOX_WIDTH]),
    { stiffness: 150, damping: 25 },
  );

  const handleMouseMove = (event: React.MouseEvent<HTMLDivElement>) => {
    if (shouldReduceMotion) return;
    const rect = event.currentTarget.getBoundingClientRect();
    gradientX1Raw.set((event.clientX - rect.left) / rect.width);
  };

  const handleMouseLeave = () => {
    if (shouldReduceMotion) return;
    gradientX1Raw.set(0.5);
  };

  return (
    <div
      className={cn(
        "screen-line-bottom after:z-1 after:bg-foreground/15",
        className,
      )}
    >
      <div
        className="overflow-hidden"
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
      >
        <div className="flex w-full translate-y-[37.5%] items-center justify-center">
          <svg
            className="container size-full"
            viewBox={`0 0 ${VIEWBOX_WIDTH} 258`}
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            {/* Filled path with gradient */}
            <path
              fillRule="evenodd"
              clipRule="evenodd"
              d={WORDMARK_PATH}
              fill="url(#al-paint-gradient)"
            />
            {/* Stroke/outline for depth */}
            <path
              className="stroke-foreground/10"
              d={WORDMARK_PATH}
              strokeWidth="2"
            />
            <defs>
              <motion.linearGradient
                id="al-paint-gradient"
                x1={gradientX1}
                y1="1"
                x2="752"
                y2="257"
                gradientUnits="userSpaceOnUse"
              >
                <stop
                  offset="0.625"
                  stopColor="var(--foreground)"
                  stopOpacity="0"
                />
                <stop offset="1" stopColor="var(--foreground)" />
              </motion.linearGradient>
            </defs>
          </svg>
        </div>
      </div>
      {/* Subtle bottom glow line */}
      <div
        className="pointer-events-none absolute bottom-0 left-1/2 hidden h-px w-[50%] max-w-full -translate-x-1/2 dark:block"
        style={{
          background:
            "linear-gradient(90deg, rgba(0,0,0,0) 0%, rgba(255,255,255,0) 0%, rgba(228,228,231,0.3) 50%, rgba(0,0,0,0) 100%)",
        }}
        aria-hidden
      />
    </div>
  );
}

// ── Pixel grid definitions ──────────────────────────────────────────────

const CELL = 32;
// Each character occupies 5 cols + 1 col gap = 6 cols stride
const STRIDE = 6;

type Pixel = [col: number, row: number];

/**
 * Shift a pixel pattern by a character index offset.
 */
function shift(pixels: Pixel[], charIndex: number): Pixel[] {
  const offset = charIndex * STRIDE;
  return pixels.map(([c, r]): Pixel => [c + offset, r]);
}

// ── Character definitions (5×8 grid each) ────────────────────────────────

/** A — bold pixel A */
const CHAR_A: Pixel[] = [
  [1, 0],
  [2, 0],
  [3, 0],
  [0, 1],
  [4, 1],
  [0, 2],
  [4, 2],
  [0, 3],
  [4, 3],
  [0, 4],
  [1, 4],
  [2, 4],
  [3, 4],
  [4, 4],
  [0, 5],
  [4, 5],
  [0, 6],
  [4, 6],
  [0, 7],
  [4, 7],
];

/** L — bold pixel L */
const CHAR_L: Pixel[] = [
  [0, 0],
  [0, 1],
  [0, 2],
  [0, 3],
  [0, 4],
  [0, 5],
  [0, 6],
  [0, 7],
  [1, 7],
  [2, 7],
  [3, 7],
  [4, 7],
];

/** I — pixel I with top/bottom bars */
const CHAR_I: Pixel[] = [
  [0, 0],
  [1, 0],
  [2, 0],
  [3, 0],
  [4, 0],
  [2, 1],
  [2, 2],
  [2, 3],
  [2, 4],
  [2, 5],
  [2, 6],
  [0, 7],
  [1, 7],
  [2, 7],
  [3, 7],
  [4, 7],
];

/** S — pixel S */
const CHAR_S: Pixel[] = [
  [1, 0],
  [2, 0],
  [3, 0],
  [0, 1],
  [4, 1],
  [0, 2],
  [1, 3],
  [2, 3],
  [3, 3],
  [4, 4],
  [4, 5],
  [0, 6],
  [4, 6],
  [1, 7],
  [2, 7],
  [3, 7],
];

/** T — pixel T */
const CHAR_T: Pixel[] = [
  [0, 0],
  [1, 0],
  [2, 0],
  [3, 0],
  [4, 0],
  [2, 1],
  [2, 2],
  [2, 3],
  [2, 4],
  [2, 5],
  [2, 6],
  [2, 7],
];

/** R — pixel R */
const CHAR_R: Pixel[] = [
  [0, 0],
  [1, 0],
  [2, 0],
  [3, 0],
  [0, 1],
  [4, 1],
  [0, 2],
  [4, 2],
  [0, 3],
  [4, 3],
  [0, 4],
  [1, 4],
  [2, 4],
  [3, 4],
  [0, 5],
  [3, 5],
  [0, 6],
  [4, 6],
  [0, 7],
  [4, 7],
];

// ── Assemble "ALISTAIR" ──────────────────────────────────────────────────
//        0  1  2  3  4  5  6  7
//        A  L  I  S  T  A  I  R

const ALL_PIXELS: Pixel[] = [
  ...shift(CHAR_A, 0),
  ...shift(CHAR_L, 1),
  ...shift(CHAR_I, 2),
  ...shift(CHAR_S, 3),
  ...shift(CHAR_T, 4),
  ...shift(CHAR_A, 5),
  ...shift(CHAR_I, 6),
  ...shift(CHAR_R, 7),
];

/**
 * Convert pixels to SVG path commands.
 * Each pixel is a rectangle: M{x} {y}h{c}v{c}h-{c}v-{c}Z
 */
function pixelsToPath(pixels: Pixel[]): string {
  return pixels
    .map(([col, row]) => {
      const x = col * CELL;
      const y = row * CELL;
      return `M${x} ${y}h${CELL}v${CELL}h-${CELL}v-${CELL}Z`;
    })
    .join(" ");
}

const WORDMARK_PATH = pixelsToPath(ALL_PIXELS);
