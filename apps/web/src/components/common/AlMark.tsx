/**
 * AlMark — pixel-art "AL" logo mark built from SVG rectangle paths.
 * Same approach as chanhdai.com's chanhdai-mark.tsx.
 *
 * Grid: 32×32px cells, viewBox 0 0 384 256 (12×8)
 * "A": 6 columns wide, "L": 5 columns wide (1-col gap between), 2-cell stems
 */
export function AlMark(props: React.ComponentProps<"svg">) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 384 256"
      aria-hidden
      {...props}
    >
      <path fill="currentColor" d={AL_PATH} />
    </svg>
  );
}

// ── Pixel grid definitions ──────────────────────────────────────────────

const CELL = 32;

type Pixel = [col: number, row: number];

/**
 * "A" — 6 cols × 8 rows, chunky 2-cell pixel style
 *
 *   ..XX..
 *   .XXXX.
 *   XX..XX
 *   XX..XX
 *   XXXXXX
 *   XX..XX
 *   XX..XX
 *   XX..XX
 */
const A_PIXELS: Pixel[] = [
  [2, 0],
  [3, 0],
  [1, 1],
  [2, 1],
  [3, 1],
  [4, 1],
  [0, 2],
  [1, 2],
  [4, 2],
  [5, 2],
  [0, 3],
  [1, 3],
  [4, 3],
  [5, 3],
  [0, 4],
  [1, 4],
  [2, 4],
  [3, 4],
  [4, 4],
  [5, 4],
  [0, 5],
  [1, 5],
  [4, 5],
  [5, 5],
  [0, 6],
  [1, 6],
  [4, 6],
  [5, 6],
  [0, 7],
  [1, 7],
  [4, 7],
  [5, 7],
];

/**
 * "L" — offset by 7 cols (1-col gap after A), 5 cols × 8 rows, 2-cell stem & base
 *
 *   XX...
 *   XX...
 *   XX...
 *   XX...
 *   XX...
 *   XX...
 *   XXXXX
 *   XXXXX
 */
const L_PIXELS: Pixel[] = [
  [7, 0],
  [8, 0],
  [7, 1],
  [8, 1],
  [7, 2],
  [8, 2],
  [7, 3],
  [8, 3],
  [7, 4],
  [8, 4],
  [7, 5],
  [8, 5],
  [7, 6],
  [8, 6],
  [9, 6],
  [10, 6],
  [11, 6],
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
