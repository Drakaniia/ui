"use client";

import { useEffect, useRef } from "react";

import { cn } from "@/lib/utils";

interface DotGridSpotlightProps {
  /** Grid spacing in px — must match the BackgroundDots pattern (12px). */
  spacing?: number;
  /** Dot radius at rest. */
  baseRadius?: number;
  /** Dot radius at the center of the spotlight. */
  activeRadius?: number;
  /** How far (px) the cursor's influence reaches. */
  interactionRadius?: number;
  /** Peak opacity at the spotlight center. */
  activeMaxAlpha?: number;
  /** Fade the overlay toward the bottom, matching BackgroundDots' fadeBottomMask. */
  fadeBottomMask?: boolean;
  className?: string;
}

/**
 * Cursor-tracking "spotlight" over a dot grid: dots near the mouse grow and
 * brighten, giving the grid an interactive reveal on hover. It renders only
 * the lit dots on a transparent canvas layered over the static BackgroundDots
 * svg, so the base grid keeps working without JS and in SSR.
 *
 * Grid coordinates match the svg pattern: 12px tiles whose 2x2 dots sit at
 * centers (1 + 12k, 1 + 12l) of the content box (the `pt-1` padding included).
 */
export default function DotGridSpotlight({
  spacing = 12,
  baseRadius = 1,
  activeRadius = 2.2,
  interactionRadius = 128,
  activeMaxAlpha = 0.75,
  fadeBottomMask = false,
  className,
}: DotGridSpotlightProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const parent = canvas.parentElement;
    if (!parent) return;

    let width = 0;
    let height = 0;
    let padTop = 0;
    let rectLeft = 0;
    let rectTop = 0;
    let frameId: number | null = null;
    let color = "";
    const mouse = { x: -1000, y: -1000, active: false };

    const updateColor = () => {
      color =
        getComputedStyle(document.documentElement)
          .getPropertyValue("--foreground")
          .trim() || "currentColor";
    };

    const updateRect = () => {
      const rect = canvas.getBoundingClientRect();
      rectLeft = rect.left;
      rectTop = rect.top;
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      if (!mouse.active || width === 0 || height === 0) return;

      ctx.fillStyle = color;

      // Only iterate dots that can possibly be lit.
      const minX = Math.max(0, mouse.x - interactionRadius);
      const maxX = Math.min(width, mouse.x + interactionRadius);
      const minY = Math.max(0, mouse.y - interactionRadius);
      const maxY = Math.min(height, mouse.y + interactionRadius);

      const startX = 1 + Math.floor((minX - 1) / spacing) * spacing;
      const startY = 1 + Math.floor((minY - 1) / spacing) * spacing;

      for (let x = startX; x <= maxX; x += spacing) {
        for (let y = startY; y <= maxY; y += spacing) {
          const dx = x - mouse.x;
          const dy = y - mouse.y;
          const distance = Math.sqrt(dx * dx + dy * dy);
          if (distance > interactionRadius) continue;

          const factor = 1 - distance / interactionRadius;
          ctx.globalAlpha = activeMaxAlpha * factor;
          ctx.beginPath();
          ctx.arc(
            x,
            y,
            baseRadius + (activeRadius - baseRadius) * factor,
            0,
            Math.PI * 2,
          );
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
    };

    const resize = () => {
      const dpr = window.devicePixelRatio || 1;
      padTop = parseFloat(getComputedStyle(canvas).paddingTop) || 0;
      updateColor();

      // The canvas box matches the svg box (both absolute inset-0); its
      // content area starts below the pt-1 padding, so grid coordinates line
      // up with the svg pattern.
      const rect = canvas.getBoundingClientRect();
      rectLeft = rect.left;
      rectTop = rect.top;
      width = rect.width;
      height = Math.max(0, rect.height - padTop);
      if (width === 0 || height === 0) return;

      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw();

      requestAnimationFrame(() => {
        canvas.dataset.ready = "true";
      });
    };

    const handleMouseMove = (e: MouseEvent) => {
      mouse.x = e.clientX - rectLeft;
      mouse.y = e.clientY - rectTop - padTop;
      mouse.active = true;

      if (frameId === null) {
        frameId = requestAnimationFrame(() => {
          draw();
          frameId = null;
        });
      }
    };

    const handleMouseLeave = () => {
      mouse.active = false;
      if (frameId === null) {
        frameId = requestAnimationFrame(() => {
          draw();
          frameId = null;
        });
      }
    };

    const themeObserver = new MutationObserver(() => {
      updateColor();
      if (mouse.active && frameId === null) {
        frameId = requestAnimationFrame(() => {
          draw();
          frameId = null;
        });
      }
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    parent.addEventListener("mousemove", handleMouseMove);
    parent.addEventListener("mouseleave", handleMouseLeave);
    window.addEventListener("scroll", updateRect, { passive: true });

    const resizeObserver = new ResizeObserver(() => resize());
    resizeObserver.observe(parent);

    resize();

    return () => {
      parent.removeEventListener("mousemove", handleMouseMove);
      parent.removeEventListener("mouseleave", handleMouseLeave);
      window.removeEventListener("scroll", updateRect);
      themeObserver.disconnect();
      resizeObserver.disconnect();
      if (frameId !== null) cancelAnimationFrame(frameId);
    };
  }, [spacing, baseRadius, activeRadius, interactionRadius, activeMaxAlpha]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      data-ready="false"
      className={cn(
        "pointer-events-none absolute inset-0 z-[-1] h-full w-full pt-1",
        "opacity-0 transition-opacity duration-500 data-[ready=true]:opacity-100",
        fadeBottomMask &&
          "[mask-image:linear-gradient(to_bottom,black_0%,rgba(0,0,0,0.6)_75%,transparent_100%)]",
        className,
      )}
    />
  );
}
