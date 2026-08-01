/**
 * AlMark — pixel-art "AL" logo mark built from SVG rectangle paths.
 * Same approach as chanhdai.com's chanhdai-mark.tsx.
 *
 * Grid: 32×32px cells, viewBox 0 0 512 256
 * "A": 6 columns wide, "L": 5 columns wide (1-col gap between)
 */
export function AlMark(props: React.ComponentProps<"svg">) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 512 256"
      aria-hidden
      {...props}
    >
      <path fill="currentColor" d={AL_PATH} />
    </svg>
  );
}

/**
 * Returns the raw SVG markup for the AL mark (e.g. for OG images, etc.)
 */
export function getAlMarkSVG(): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 512 256"><path fill="currentColor" d="${AL_PATH}"/></svg>`;
}

// ── Pixel grid definitions ──────────────────────────────────────────────

const CELL = 32;

type Pixel = [col: number, row: number];

/**
 * "A" — 6 cols × 8 rows, bold pixel style
 *
 *   ..XX..
 *   .X..X.
 *   .X..X.
 *   X....X
 *   XXXXXX
 *   X....X
 *   X....X
 *   X....X
 */
const A_PIXELS: Pixel[] = [
  [2, 0],
  [3, 0],
  [1, 1],
  [4, 1],
  [1, 2],
  [4, 2],
  [0, 3],
  [5, 3],
  [0, 4],
  [1, 4],
  [2, 4],
  [3, 4],
  [4, 4],
  [5, 4],
  [0, 5],
  [5, 5],
  [0, 6],
  [5, 6],
  [0, 7],
  [5, 7],
];

/**
 * "L" — offset by 7 cols (1-col gap after A), 5 cols × 8 rows
 *
 *   X....
 *   X....
 *   X....
 *   X....
 *   X....
 *   X....
 *   X....
 *   XXXXX
 */
const L_PIXELS: Pixel[] = [
  [7, 0],
  [7, 1],
  [7, 2],
  [7, 3],
  [7, 4],
  [7, 5],
  [7, 6],
  [7, 7],
  [8, 7],
  [9, 7],
  [10, 7],
  [11, 7],
];

const AL_PATH = [...A_PIXELS, ...L_PIXELS]
  .map(([col, row]) => {
    const x = col * CELL;
    const y = row * CELL;
    return `M${x} ${y}h${CELL}v${CELL}h-${CELL}v-${CELL}Z`;
  })
  .join(" ");
