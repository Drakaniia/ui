type Swatches = Readonly<Record<"gray" | "orange" | "red", string>>;

// --- Palette ---
// Single source of truth for the site's warm accent palette. Everything else
// (the contribution heatmap ramp, links, markdown highlights, callout wash) is
// derived in src/styles/tokens.css from the `--brand-*` variables emitted here,
// so re-theming means editing the swatches below and nothing else.
export const PALETTE = {
  light: {
    /** Empty state — contribution heatmap cells with no activity. */
    gray: "#d9d9d9",
    /** Yellow orange — mid-activity heat and warm gold accents. */
    orange: "#f7c873",
    /** Light red — peak activity and link/attention accents. */
    red: "#f2635b",
  },
  dark: {
    // Tuned for the dark teal-black background: the same hues lifted in
    // lightness so they stay legible and warm instead of muddy.
    gray: "#2c3b40",
    orange: "#f9cd80",
    red: "#f6746b",
  },
} as const satisfies Record<"light" | "dark", Swatches>;

const toCssVars = (swatches: Swatches) =>
  [
    `  --brand-gray: ${swatches.gray};`,
    `  --brand-orange: ${swatches.orange};`,
    `  --brand-red: ${swatches.red};`,
  ].join("\n");

/**
 * The swatches serialised as the `--brand-*` custom properties. Injected once
 * by the root layout so the palette stays in TypeScript (no build step) while
 * CSS still owns every derived colour.
 */
export const PALETTE_CSS = [
  ":root {",
  toCssVars(PALETTE.light),
  "}",
  "",
  ".dark {",
  toCssVars(PALETTE.dark),
  "}",
].join("\n");
