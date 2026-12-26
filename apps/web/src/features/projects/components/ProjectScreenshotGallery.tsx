"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import { ArrowLeft, ArrowRight, X } from "lucide-react";

import BrowserWrapper from "@/components/common/BrowserWrapper";
import ImageWithLoader from "@/components/common/ImageWithLoader";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  type CarouselApi,
  useCarouselMetrics,
} from "@drakaniia/ui/carousel";
import { Dialog, DialogContent, DialogTitle } from "@drakaniia/ui/dialog";
import { Button } from "@drakaniia/ui/button";
import { cn } from "@/lib/utils";

type ProjectScreenshotGalleryProps = {
  screenshots: string[];
  projectTitle: string;
};

/**
 * Displays a carousel of app screenshots with a lightbox modal for full-size viewing.
 * Each screenshot is wrapped in a BrowserWrapper for visual consistency.
 */
export default function ProjectScreenshotGallery({
  screenshots,
  projectTitle,
}: ProjectScreenshotGalleryProps) {
  const [carouselApi, setCarouselApi] = useState<CarouselApi>();
  const trigger = useRef<HTMLButtonElement>(null);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);

  const goToPrev = useCallback(() => {
    setLightboxIndex((prev) => (prev > 0 ? prev - 1 : screenshots.length - 1));
  }, [screenshots.length]);

  const goToNext = useCallback(() => {
    setLightboxIndex((prev) => (prev < screenshots.length - 1 ? prev + 1 : 0));
  }, [screenshots.length]);

  // Keyboard navigation for lightbox
  useEffect(() => {
    if (!lightboxOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        goToPrev();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        goToNext();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [lightboxOpen, goToPrev, goToNext]);

  if (!screenshots || screenshots.length === 0) return null;

  return (
    <>
      <div className="w-full px-5 py-5 md:px-6 xl:px-12">
        <h3 className="mb-4 text-sm font-medium text-foreground">
          App Preview
        </h3>

        <div className="relative">
          <Carousel
            setApi={setCarouselApi}
            opts={{ align: "center", loop: screenshots.length > 1 }}
            className="w-full"
          >
            <CarouselContent>
              {screenshots.map((src, index) => (
                <CarouselItem key={src} className="basis-full">
                  <button
                    type="button"
                    onClick={(event) => {
                      trigger.current = event.currentTarget;
                      setLightboxIndex(index);
                      setLightboxOpen(true);
                    }}
                    className="group w-full cursor-zoom-in focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 rounded-xl"
                    aria-label={`View ${projectTitle} screenshot ${index + 1} in full size`}
                  >
                    <BrowserWrapper>
                      <div className="relative aspect-video w-full overflow-hidden bg-muted/40">
                        <ImageWithLoader
                          alt={`${projectTitle} screenshot ${index + 1}`}
                          src={src}
                          width={1000}
                          height={563}
                          className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-[1.02]"
                          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 100vw, 1000px"
                        />
                      </div>
                    </BrowserWrapper>
                  </button>
                </CarouselItem>
              ))}
            </CarouselContent>

            {/* Navigation arrows — only shown when there are multiple slides */}
            {screenshots.length > 1 && (
              <>
                <CarouselArrow
                  direction="prev"
                  api={carouselApi}
                  className="-left-4 lg:-left-12"
                />
                <CarouselArrow
                  direction="next"
                  api={carouselApi}
                  className="-right-4 lg:-right-12"
                />
              </>
            )}
          </Carousel>

          {/* Dot indicators + counter — only shown when there are multiple slides */}
          {screenshots.length > 1 && (
            <div className="mt-4 flex items-center justify-center gap-3">
              <CarouselDots api={carouselApi} total={screenshots.length} />
              <CarouselCounter api={carouselApi} total={screenshots.length} />
            </div>
          )}
        </div>
      </div>

      {/* Lightbox Modal */}
      <Dialog open={lightboxOpen} onOpenChange={setLightboxOpen}>
        <DialogContent
          className="flex max-w-[96vw] flex-col gap-2 border-none bg-transparent p-0 shadow-none sm:max-w-[90vw] lg:max-w-[80vw]"
          showCloseButton={false}
          overlayClassName="bg-black/90 backdrop-blur-sm"
          aria-describedby={undefined}
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            trigger.current?.focus();
          }}
        >
          <DialogTitle className="sr-only">
            {projectTitle} screenshots
          </DialogTitle>
          <div className="order-last flex items-center justify-center gap-3 text-white">
            {/* Close button */}
            <button
              type="button"
              onClick={() => setLightboxOpen(false)}
              className="order-last flex size-11 items-center justify-center rounded-full bg-white/10 text-white backdrop-blur-sm transition-colors hover:bg-white/20"
              aria-label="Close lightbox"
            >
              <X className="size-5" />
            </button>

            {/* Counter */}
            <div aria-live="polite" className="order-2 tabular-nums">
              <span className="rounded-full bg-black/60 px-3 py-1 text-sm font-medium text-white backdrop-blur-sm">
                {lightboxIndex + 1} / {screenshots.length}
              </span>
            </div>

            {/* Navigation arrows */}
            {screenshots.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={goToPrev}
                  className="order-1 flex size-11 items-center justify-center rounded-full bg-white/10 text-white backdrop-blur-sm transition-colors hover:bg-white/20"
                  aria-label="Previous screenshot"
                >
                  <ArrowLeft className="size-5" />
                </button>
                <button
                  type="button"
                  onClick={goToNext}
                  className="order-3 flex size-11 items-center justify-center rounded-full bg-white/10 text-white backdrop-blur-sm transition-colors hover:bg-white/20"
                  aria-label="Next screenshot"
                >
                  <ArrowRight className="size-5" />
                </button>
              </>
            )}
          </div>
          {/* Full-size image with swipe support */}
          <SwipeContainer
            onSwipeLeft={goToNext}
            onSwipeRight={goToPrev}
            className="relative flex items-center justify-center"
          >
            {screenshots[lightboxIndex] && (
              <ImageWithLoader
                alt={`${projectTitle} screenshot ${lightboxIndex + 1}`}
                src={screenshots[lightboxIndex]}
                width={1920}
                height={1080}
                className="max-h-[calc(100dvh-6rem)] w-full rounded-lg object-contain"
                sizes="90vw"
                unoptimized
              />
            )}
          </SwipeContainer>
        </DialogContent>
      </Dialog>
    </>
  );
}

/* ─── Swipe container ─── */

const SWIPE_THRESHOLD = 50; // Minimum horizontal distance (px) to register a swipe

function SwipeContainer({
  onSwipeLeft,
  onSwipeRight,
  className,
  children,
}: {
  onSwipeLeft: () => void;
  onSwipeRight: () => void;
  className?: string;
  children: React.ReactNode;
}) {
  const touchStart = useRef<{ x: number; y: number } | null>(null);

  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    const touch = e.touches[0];
    if (touch) {
      touchStart.current = { x: touch.clientX, y: touch.clientY };
    }
  }, []);

  const handleTouchEnd = useCallback(
    (e: React.TouchEvent) => {
      const start = touchStart.current;
      const touch = e.changedTouches[0];
      if (!start || !touch) return;

      const deltaX = touch.clientX - start.x;
      const deltaY = touch.clientY - start.y;

      // Only register horizontal swipes (ignore vertical scrolling)
      if (
        Math.abs(deltaX) > Math.abs(deltaY) &&
        Math.abs(deltaX) > SWIPE_THRESHOLD
      ) {
        if (deltaX > 0) {
          onSwipeRight();
        } else {
          onSwipeLeft();
        }
      }

      touchStart.current = null;
    },
    [onSwipeLeft, onSwipeRight],
  );

  return (
    <div
      className={cn("touch-pan-y", className)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {children}
    </div>
  );
}

/* ─── Carousel sub-components ─── */

type CarouselArrowProps = {
  direction: "prev" | "next";
  api?: CarouselApi;
  className?: string;
};

function CarouselArrow({ direction, api, className }: CarouselArrowProps) {
  const { canScrollPrev, canScrollNext } = useCarouselMetrics(api);

  const isPrev = direction === "prev";
  const disabled = isPrev ? !canScrollPrev : !canScrollNext;

  return (
    <Button
      variant="outline"
      size="icon"
      className={cn(
        "absolute top-1/2 z-10 size-10 -translate-y-1/2 rounded-full bg-background/80 backdrop-blur-sm shadow-sm",
        className,
      )}
      disabled={disabled}
      onClick={() => (isPrev ? api?.scrollPrev() : api?.scrollNext())}
      aria-label={isPrev ? "Previous screenshot" : "Next screenshot"}
    >
      {isPrev ? (
        <ArrowLeft className="size-4" />
      ) : (
        <ArrowRight className="size-4" />
      )}
    </Button>
  );
}

type CarouselDotsProps = {
  api?: CarouselApi;
  total: number;
};

function CarouselDots({ api, total }: CarouselDotsProps) {
  const { selectedIndex } = useCarouselMetrics(api);

  return (
    <div className="flex items-center gap-1.5">
      {Array.from({ length: total }).map((_, index) => (
        <button
          key={index}
          type="button"
          onClick={() => api?.scrollTo(index)}
          className={cn(
            "h-2 rounded-full transition-all duration-200",
            selectedIndex === index
              ? "bg-foreground w-6"
              : "bg-muted-foreground/30 hover:bg-muted-foreground/50 w-2",
          )}
          aria-label={`Go to screenshot ${index + 1}`}
        />
      ))}
    </div>
  );
}

type CarouselCounterProps = {
  api?: CarouselApi;
  total: number;
};

function CarouselCounter({ api, total }: CarouselCounterProps) {
  const { selectedIndex } = useCarouselMetrics(api);

  return (
    <span className="text-xs tabular-nums text-muted-foreground">
      {selectedIndex + 1} / {total}
    </span>
  );
}
