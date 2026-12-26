"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowRightIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
} from "lucide-react";
import { useInView } from "motion/react";

import { Button } from "@drakaniia/ui/button";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  type CarouselApi,
  useCarouselMetrics,
} from "@drakaniia/ui/carousel";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
} from "@drakaniia/ui/pagination";

import type { ProjectType } from "@/features/projects/types/ProjectType";
import ProjectCardItem from "@/features/projects/components/ProjectCardItem";
import { useProjectSpotlight } from "@/features/projects/hooks/useProjectSpotlight";

export default function Projects({ data }: { data: ProjectType[] }) {
  const [api, setApi] = React.useState<CarouselApi>();
  const { selectedIndex, slidesCount } = useCarouselMetrics(api);
  const current = selectedIndex + 1;
  const spotlightProps = useProjectSpotlight();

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
        <CarouselContent className="project-spotlight" {...spotlightProps}>
          {data.map((item, index) => (
            <LazySlide key={item.slug} item={item} index={index} />
          ))}
        </CarouselContent>
      </Carousel>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Pagination className="mx-0 w-auto justify-start">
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
              <span
                className="px-3 text-sm tabular-nums text-muted-foreground"
                aria-live="polite"
              >
                {slidesCount > 0 ? `${current} / ${slidesCount}` : "0 / 0"}
              </span>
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

        <Button asChild variant="outline">
          <Link href="/projects">
            View all projects
            <ArrowRightIcon className="size-4" />
          </Link>
        </Button>
      </div>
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
