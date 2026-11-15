import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@drakaniia/ui/carousel";

export default function CarouselDemo() {
  return (
    <Carousel className="mx-12 w-full max-w-xs">
      <CarouselContent>
        {[1, 2, 3, 4, 5].map((n) => (
          <CarouselItem key={n}>
            <div className="flex aspect-square items-center justify-center rounded-xl border border-dashed border-edge text-4xl font-semibold">
              {n}
            </div>
          </CarouselItem>
        ))}
      </CarouselContent>
      <CarouselPrevious />
      <CarouselNext />
    </Carousel>
  );
}
