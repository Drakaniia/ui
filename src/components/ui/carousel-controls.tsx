"use client";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { ArrowLeft, ArrowRight } from "lucide-react";
import type { ComponentProps } from "react";
import { useCarousel, useCarouselMetrics } from "./carousel-context";

export function CarouselPrevious({
  className,
  variant = "outline",
  size = "icon",
  ...props
}: ComponentProps<typeof Button>) {
  const { canScrollPrev, orientation, scrollPrev } = useCarousel();

  return (
    <Button
      data-slot="carousel-previous"
      variant={variant}
      size={size}
      className={cn(
        "absolute size-10 rounded-full shadow-sm",
        orientation === "horizontal"
          ? "top-1/2 -left-12 -translate-y-1/2"
          : "-top-12 left-1/2 -translate-x-1/2 rotate-90",
        className,
      )}
      disabled={!canScrollPrev}
      onClick={scrollPrev}
      {...props}
    >
      <ArrowLeft />
      <span className="sr-only">Previous slide</span>
    </Button>
  );
}

export function CarouselNext({
  className,
  variant = "outline",
  size = "icon",
  ...props
}: ComponentProps<typeof Button>) {
  const { canScrollNext, orientation, scrollNext } = useCarousel();

  return (
    <Button
      data-slot="carousel-next"
      variant={variant}
      size={size}
      className={cn(
        "absolute size-10 rounded-full shadow-sm",
        orientation === "horizontal"
          ? "top-1/2 -right-12 -translate-y-1/2"
          : "-bottom-12 left-1/2 -translate-x-1/2 rotate-90",
        className,
      )}
      disabled={!canScrollNext}
      onClick={scrollNext}
      {...props}
    >
      <ArrowRight />
      <span className="sr-only">Next slide</span>
    </Button>
  );
}

export function CarouselIndicator({
  className,
  totalSlides,
  ...props
}: ComponentProps<"div"> & { readonly totalSlides?: number }) {
  const { api, orientation } = useCarousel();
  const { selectedIndex, slidesCount } = useCarouselMetrics(api);
  const slides = totalSlides ?? slidesCount;

  if (slides === 0) return null;

  return (
    <div
      data-slot="carousel-indicator"
      className={cn(
        "flex items-center justify-center gap-1",
        orientation === "horizontal" ? "mt-4" : "ml-4",
        className,
      )}
      {...props}
    >
      {Array.from({ length: slides }).map((_, index) => (
        <button
          key={index}
          type="button"
          aria-label={`Go to slide ${index + 1}`}
          onClick={() => api?.scrollTo(index)}
          className={cn(
            "h-2 rounded-full transition-all",
            selectedIndex === index
              ? "bg-panda-text/80 w-6"
              : "bg-panda-text/50 hover:bg-panda-text/70 w-2",
          )}
        />
      ))}
    </div>
  );
}

export function CarouselCounter({
  totalSlides,
  className,
  ...props
}: ComponentProps<"div"> & { readonly totalSlides?: number }) {
  const { api } = useCarousel();
  const { selectedIndex, slidesCount } = useCarouselMetrics(api);
  const slides = totalSlides ?? slidesCount;

  if (slides === 0) return null;

  return (
    <div
      data-slot="carousel-counter"
      className={cn(
        "bg-black/40 text-white px-2 py-1 rounded text-xs font-medium tabular-nums shadow-sm border border-white/10",
        className,
      )}
      {...props}
    >
      {selectedIndex + 1} / {slides}
    </div>
  );
}
