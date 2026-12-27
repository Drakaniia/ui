"use client";

import { useCallback, useState } from "react";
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

// ── Interactive Footer Wordmark ──────────────────────────────────────────

const VIEWBOX_WIDTH = 1506; // 47 cols × 32px + 2px stroke margin
const VIEWBOX_HEIGHT = 258; // 8 rows × 32px + 2px stroke margin

/**
 * InteractiveAlistairWordmark — full-width wordmark with diagonal hatch fill,
 * merged outer outline, mouse-follow gradient, and live width dimension bar.
 * Same technique as chanhdai.com's SiteFooterInteractiveLogotype.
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
    <>
      <div
        className={cn(
          "screen-line-top screen-line-bottom relative after:z-1 after:bg-foreground/15",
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
              className="mx-auto size-full max-w-5xl"
              viewBox={`0 0 ${VIEWBOX_WIDTH} ${VIEWBOX_HEIGHT}`}
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <use href="#al-logotype-glyphs" fill="url(#al-logotype-hatch)" />
              {/* Clears hatch under translucent outline, below gradient so hover stays solid. */}
              <use
                href="#al-logotype-outline"
                className="stroke-background"
                strokeWidth="2"
              />
              <use
                href="#al-logotype-glyphs"
                fill="url(#al-logotype-gradient)"
              />
              <use
                href="#al-logotype-outline"
                className="stroke-foreground/10"
                strokeWidth="2"
              />
              <defs>
                <path
                  id="al-logotype-glyphs"
                  fillRule="evenodd"
                  clipRule="evenodd"
                  d={WORDMARK_SHIFTED_PATH}
                />
                <path id="al-logotype-outline" d={WORDMARK_OUTLINE_PATH} />
                {/* Offset to the 32-unit glyph grid so the hatch meets every corner evenly. */}
                <pattern
                  id="al-logotype-hatch"
                  x="1"
                  y="1"
                  width="8"
                  height="8"
                  patternUnits="userSpaceOnUse"
                >
                  <path
                    className="stroke-edge"
                    d="M-1 1l2-2M0 8l8-8M7 9l2-2"
                    strokeWidth="1"
                  />
                </pattern>
                <motion.linearGradient
                  id="al-logotype-gradient"
                  x1={gradientX1}
                  y1="1"
                  x2={VIEWBOX_WIDTH / 2}
                  y2={VIEWBOX_HEIGHT - 1}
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

      <LogotypeWidthDimension />
    </>
  );
}

function LogotypeWidthDimension() {
  const [width, setWidth] = useState(VIEWBOX_WIDTH);

  const measureRef = useCallback((node: HTMLDivElement | null) => {
    if (!node) return;

    const observer = new ResizeObserver(([entry]) => {
      const box = entry?.borderBoxSize[0];
      if (box) setWidth(Math.round(box.inlineSize));
    });
    observer.observe(node);

    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={measureRef}
      className="pointer-events-none relative mx-auto h-8 w-full max-w-5xl text-edge select-none"
      aria-hidden
    >
      <div className="absolute top-1 bottom-0 left-0 w-px bg-current" />
      <div className="absolute top-1 right-0 bottom-0 w-px bg-current" />

      <div className="absolute inset-x-0 bottom-0 flex items-center px-px">
        <DimensionArrow />
        <div className="h-px flex-1 bg-current" />
        <span className="px-1 font-mono text-xs/none text-muted-foreground tabular-nums">
          {width}
        </span>
        <div className="h-px flex-1 bg-current" />
        <DimensionArrow className="-scale-x-100" />
      </div>
    </div>
  );
}

function DimensionArrow({ className }: { className?: string }) {
  return (
    <svg
      className={cn("shrink-0", className)}
      width={9}
      height={7}
      viewBox="0 0 9 7"
      fill="none"
      stroke="currentColor"
      strokeWidth={1}
      strokeLinejoin="round"
    >
      <path d="M.5 3.5 8.5.5v6Z" />
    </svg>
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
function pixelsToPath(pixels: Pixel[], offset = 0): string {
  return pixels
    .map(([col, row]) => {
      const x = col * CELL + offset;
      const y = row * CELL + offset;
      return `M${x} ${y}h${CELL}v${CELL}h-${CELL}v-${CELL}Z`;
    })
    .join(" ");
}

/**
 * Trace closed outer contours from filled pixel cells so translucent strokes
 * have no internal cell seams or double-blended overlaps.
 */
function pixelsToOutlinePath(pixels: Pixel[], offset = 0): string {
  const filled = new Set(pixels.map(([c, r]) => `${c},${r}`));
  const has = (c: number, r: number) => filled.has(`${c},${r}`);
  const out = new Map<string, [number, number][]>();
  const addEdge = (x1: number, y1: number, x2: number, y2: number) => {
    const k = `${x1},${y1}`;
    const list = out.get(k);
    if (list) list.push([x2, y2]);
    else out.set(k, [[x2, y2]]);
  };

  for (const [c, r] of pixels) {
    if (!has(c, r - 1)) addEdge(c, r, c + 1, r);
    if (!has(c + 1, r)) addEdge(c + 1, r, c + 1, r + 1);
    if (!has(c, r + 1)) addEdge(c + 1, r + 1, c, r + 1);
    if (!has(c - 1, r)) addEdge(c, r + 1, c, r);
  }

  const loops: string[] = [];
  for (const [startKey, nexts] of out) {
    while (nexts.length > 0) {
      const parts = startKey.split(",");
      const sx = Number(parts[0]);
      const sy = Number(parts[1]);
      let [cx, cy] = nexts.pop()!;
      const pts: [number, number][] = [
        [sx, sy],
        [cx, cy],
      ];
      while (cx !== sx || cy !== sy) {
        const list = out.get(`${cx},${cy}`);
        if (!list?.length) break;
        [cx, cy] = list.pop()!;
        pts.push([cx, cy]);
      }
      // Collapse collinear vertices so straight runs stay single SVG commands.
      const simp: [number, number][] = [];
      const n = pts.length - 1;
      for (let i = 0; i < n; i++) {
        const prev = pts[(i - 1 + n) % n];
        const curr = pts[i];
        const next = pts[(i + 1) % n];
        if (!prev || !curr || !next) continue;
        if (
          !(prev[0] === curr[0] && curr[0] === next[0]) &&
          !(prev[1] === curr[1] && curr[1] === next[1])
        ) {
          simp.push(curr);
        }
      }
      const cmds = simp.map(([x, y], i) => {
        const px = x * CELL + offset;
        const py = y * CELL + offset;
        const prev = simp[i - 1];
        if (!prev) return `M${px} ${py}`;
        return prev[0] === x ? `V${py}` : `H${px}`;
      });
      loops.push(`${cmds.join("")}Z`);
    }
  }
  return loops.join("");
}

const WORDMARK_PATH = pixelsToPath(ALL_PIXELS);
const WORDMARK_SHIFTED_PATH = pixelsToPath(ALL_PIXELS, 1);
const WORDMARK_OUTLINE_PATH = pixelsToOutlinePath(ALL_PIXELS, 1);
