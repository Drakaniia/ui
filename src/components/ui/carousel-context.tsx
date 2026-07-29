"use client";

import type useEmblaCarousel from "embla-carousel-react";
import type { UseEmblaCarouselType } from "embla-carousel-react";
import {
  createContext,
  useCallback,
  useContext,
  useSyncExternalStore,
} from "react";

export type CarouselApi = UseEmblaCarouselType[1];
type UseCarouselParameters = Parameters<typeof useEmblaCarousel>;
export type CarouselOptions = UseCarouselParameters[0];
export type CarouselPlugin = UseCarouselParameters[1];

export type CarouselProps = {
  readonly opts?: CarouselOptions;
  readonly orientation?: "horizontal" | "vertical";
  readonly plugins?: CarouselPlugin;
  readonly setApi?: (api: CarouselApi) => void;
};

export type CarouselContextProps = {
  readonly api: ReturnType<typeof useEmblaCarousel>[1];
  readonly canScrollNext: boolean;
  readonly canScrollPrev: boolean;
  readonly carouselRef: ReturnType<typeof useEmblaCarousel>[0];
  readonly scrollNext: () => void;
  readonly scrollPrev: () => void;
} & CarouselProps;

export type CarouselMetrics = {
  readonly canScrollNext: boolean;
  readonly canScrollPrev: boolean;
  readonly selectedIndex: number;
  readonly slidesCount: number;
};

type CarouselSnapshot = `${0 | 1}:${0 | 1}:${number}:${number}`;

const EMPTY_SNAPSHOT: CarouselSnapshot = "0:0:0:0";

export const CarouselContext = createContext<CarouselContextProps | null>(null);

export function useCarousel(): CarouselContextProps {
  const context = useContext(CarouselContext);

  if (!context) {
    throw new Error("useCarousel must be used within a <Carousel />");
  }

  return context;
}

export function useCarouselMetrics(api: CarouselApi): CarouselMetrics {
  const subscribe = useCallback(
    (onStoreChange: () => void) => subscribeToCarousel(api, onStoreChange),
    [api],
  );
  const getSnapshot = useCallback(() => readCarouselSnapshot(api), [api]);
  const snapshot = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getEmptySnapshot,
  );

  return parseCarouselSnapshot(snapshot);
}

function subscribeToCarousel(
  api: CarouselApi,
  onStoreChange: () => void,
): () => void {
  if (!api) return noop;

  api.on("reInit", onStoreChange);
  api.on("select", onStoreChange);

  return () => {
    api.off("reInit", onStoreChange);
    api.off("select", onStoreChange);
  };
}

function readCarouselSnapshot(api: CarouselApi): CarouselSnapshot {
  if (!api) return EMPTY_SNAPSHOT;

  const canScrollPrev = api.canScrollPrev() ? 1 : 0;
  const canScrollNext = api.canScrollNext() ? 1 : 0;

  return `${canScrollPrev}:${canScrollNext}:${api.selectedScrollSnap()}:${api.scrollSnapList().length}`;
}

function parseCarouselSnapshot(snapshot: CarouselSnapshot): CarouselMetrics {
  const [canScrollPrev, canScrollNext, selectedIndex, slidesCount] =
    snapshot.split(":");

  return {
    canScrollPrev: canScrollPrev === "1",
    canScrollNext: canScrollNext === "1",
    selectedIndex: Number(selectedIndex),
    slidesCount: Number(slidesCount),
  };
}

function getEmptySnapshot(): CarouselSnapshot {
  return EMPTY_SNAPSHOT;
}

function noop(): void {}
