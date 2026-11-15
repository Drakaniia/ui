"use client";

import * as React from "react";
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import { motion, useInView } from "motion/react";

import { Button } from "@/components/ui/button";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  type CarouselApi,
  useCarouselMetrics,
} from "@/components/ui/carousel";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
} from "@/components/ui/pagination";

import type { ProjectType } from "@/features/projects/types/ProjectType";
import ProjectCardItem from "@/features/projects/components/ProjectCardItem";

export default function Projects({ data }: { data: ProjectType[] }) {
  const sortedData = React.useMemo(() => {
    return [...data].sort((a, b) => (b.weight ?? 0) - (a.weight ?? 0));
  }, [data]);

  const [api, setApi] = React.useState<CarouselApi>();
  const { selectedIndex, slidesCount } = useCarouselMetrics(api);
  const current = selectedIndex + 1;

  return (
    <div className="w-full space-y-4">
      <Carousel
        setApi={setApi}
        className="w-full"
        opts={{
          align: "start",
          loop: true,
        }}
      >
        <CarouselContent>
          {sortedData.map((item, index) => (
            <LazySlide key={index} item={item} index={index} />
          ))}
        </CarouselContent>
      </Carousel>

      <Pagination>
        <PaginationContent>
          <PaginationItem>
            <Button
              variant="outline"
              size="icon"
              className="rounded-full"
              onClick={(e) => {
                e.preventDefault();
                api?.scrollPrev();
              }}
              aria-label="Previous slide"
            >
              <ChevronLeftIcon className="size-4" />
            </Button>
          </PaginationItem>
          <PaginationItem>
            <div className="flex items-center gap-2 px-4">
              {Array.from({ length: slidesCount }).map((_, index) => (
                <motion.button
                  key={index}
                  onClick={() => api?.scrollTo(index)}
                  className="h-2 rounded-full bg-primary"
                  initial={false}
                  animate={{
                    width: current === index + 1 ? 24 : 8,
                    opacity: current === index + 1 ? 1 : 0.3,
                  }}
                  transition={{
                    type: "spring",
                    stiffness: 300,
                    damping: 30,
                  }}
                  aria-label={`Go to slide ${index + 1}`}
                />
              ))}
            </div>
          </PaginationItem>
          <PaginationItem>
            <Button
              variant="outline"
              size="icon"
              className="rounded-full"
              onClick={(e) => {
                e.preventDefault();
                api?.scrollNext();
              }}
              aria-label="Next slide"
            >
              <ChevronRightIcon className="size-4" />
            </Button>
          </PaginationItem>
        </PaginationContent>
      </Pagination>
    </div>
  );
}

/**
 * One carousel slide. The thumbnail and GitHub-stars fetch inside the card
 * are deferred until the slide actually enters the viewport.
 *
 * This stops all slides from loading their images and star counts at once —
 * on mobile, every slide sits within the browser's native lazy-load distance
 * of the viewport vertically, so without this the whole carousel decoded its
 * assets at the same time and made scrolling janky. Slides that haven't been
 * viewed yet render an empty placeholder instead of a loading image.
 */
function LazySlide({ item, index }: { item: ProjectType; index: number }) {
  const slideRef = React.useRef<HTMLDivElement>(null);
  const inView = useInView(slideRef);

  return (
    <CarouselItem className="basis-full md:basis-1/2">
      <div ref={slideRef} className="h-full p-1">
        <ProjectCardItem
          item={item}
          index={index}
          sizes="(max-width: 767px) 100vw, 50vw"
          lazy={!inView}
        />
      </div>
    </CarouselItem>
  );
}
