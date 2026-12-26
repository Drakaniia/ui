"use client";

import type { FocusEvent, PointerEvent } from "react";

function getDirectChild(
  container: HTMLElement,
  target: EventTarget | null,
): HTMLElement | null {
  if (!(target instanceof Node) || target === container) return null;
  let node: Node | null = target;
  while (node && node.parentNode !== container) {
    node = node.parentNode;
  }
  return node instanceof HTMLElement ? node : null;
}

function setActiveChild(
  container: HTMLElement,
  attr: "data-spotlight-active" | "data-spotlight-focus",
  next: HTMLElement | null,
) {
  const prev = container.querySelector<HTMLElement>(`:scope > [${attr}]`);
  if (prev === next) return;
  prev?.removeAttribute(attr);

  if (next) {
    next.setAttribute(attr, "");
    container.setAttribute(attr, "");
  } else {
    container.removeAttribute(attr);
  }
}

/**
 * Keeps the last hovered/focused project card active while the pointer stays
 * inside the grid or carousel container, preventing sibling blink across gaps.
 */
export function useProjectSpotlight() {
  return {
    onPointerOver(e: PointerEvent<HTMLElement>) {
      if (e.pointerType !== "mouse") return;
      const child = getDirectChild(e.currentTarget, e.target);
      // Stay on the last hovered card when crossing the gap between cards.
      if (!child) return;
      setActiveChild(e.currentTarget, "data-spotlight-active", child);
    },
    onPointerLeave(e: PointerEvent<HTMLElement>) {
      setActiveChild(e.currentTarget, "data-spotlight-active", null);
    },
    onFocusCapture(e: FocusEvent<HTMLElement>) {
      const child = getDirectChild(e.currentTarget, e.target);
      if (!child) return;
      setActiveChild(e.currentTarget, "data-spotlight-focus", child);
    },
    onBlurCapture(e: FocusEvent<HTMLElement>) {
      if (
        e.relatedTarget instanceof Node &&
        e.currentTarget.contains(e.relatedTarget)
      ) {
        return;
      }
      setActiveChild(e.currentTarget, "data-spotlight-focus", null);
    },
  };
}
