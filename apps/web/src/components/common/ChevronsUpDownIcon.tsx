"use client";

import { useImperativeHandle } from "react";
import { motion, useAnimation } from "motion/react";

export type ChevronsUpDownIconHandle = {
  startAnimation: () => void;
  stopAnimation: () => void;
};

export type ChevronsUpDownIconProps = React.ComponentPropsWithoutRef<"svg"> & {
  ref?: React.Ref<ChevronsUpDownIconHandle>;
  /** Duration of the morph in seconds. @defaultValue 0.3 */
  duration?: number;
  /**
   * Declarative control: `true` morphs to the up state, `false` to the
   * neutral up/down state. When omitted, control is imperative through the
   * ref handle instead.
   */
  isOpen?: boolean;
};

/**
 * ChevronsUpDownIcon — a chevrons up/down toggle whose two paths morph
 * smoothly between the neutral (up + down) and flipped (up) shapes instead of
 * rotating or blinking. Ported from chanhdai.com's `chevrons-up-down-icon`.
 */
export function ChevronsUpDownIcon({
  ref,
  duration = 0.3,
  isOpen,
  ...props
}: ChevronsUpDownIconProps) {
  const controls = useAnimation();

  useImperativeHandle(ref, () => ({
    startAnimation: () => controls.start("animate"),
    stopAnimation: () => controls.start("normal"),
  }));

  const animate =
    isOpen === undefined ? controls : isOpen ? "animate" : "normal";

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      {...props}
    >
      <motion.path
        d="M7 15L12 20L17 15"
        variants={{
          normal: {
            d: "M7 15L12 20L17 15",
          },
          animate: {
            d: "M7 20L12 15L17 20",
          },
        }}
        initial="normal"
        animate={animate}
        transition={{
          duration,
        }}
      />
      <motion.path
        d="M7 9L12 4L17 9"
        variants={{
          normal: {
            d: "M7 9L12 4L17 9",
          },
          animate: {
            d: "M7 4L12 9L17 4",
          },
        }}
        initial="normal"
        animate={animate}
        transition={{
          duration,
        }}
      />
    </svg>
  );
}
