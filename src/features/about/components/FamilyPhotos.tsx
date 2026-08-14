"use client";

import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
// TODO: Re-enable images when family photos are added back
// import Image from "next/image";
import { useState } from "react";
import { GET_FAMILY_PHOTOS } from "../data/static";
// import { getShimmerDataUrl } from "@/lib/utils";

export default function FamilyPhotos() {
  const [isOpen, setIsOpen] = useState(false);
  const [initialSlide, setInitialSlide] = useState(0);
  const photos = GET_FAMILY_PHOTOS();

  const handleImageClick = (index: number) => {
    setInitialSlide(index);
    setIsOpen(true);
  };

  return (
    <figure className="max-w-2xl mx-auto w-full mb-4 space-y-2">
      {/* Mobile Carousel View */}
      <div className="md:hidden w-full">
        <Carousel
          opts={{
            loop: true,
          }}
          className="w-full"
        >
          <CarouselContent>
            {photos.map((_photo, index) => (
              <CarouselItem key={index}>
                <div
                  className="relative w-full overflow-hidden rounded-xl cursor-pointer"
                  onClick={() => handleImageClick(index)}
                >
                  {/* TODO: Add family photo image (mobile) */}
                  {/* <Image
                    src={_photo.src}
                    alt={_photo.alt}
                    width={_photo.width}
                    height={_photo.height}
                    className="h-auto w-full rounded-xl object-cover"
                    sizes="100vw"
                    placeholder="blur"
                    blurDataURL={getShimmerDataUrl(_photo.width, _photo.height)}
                  /> */}
                </div>
              </CarouselItem>
            ))}
          </CarouselContent>
          <CarouselPrevious className="left-2 bg-background/50 hover:bg-background/70 border-none" />
          <CarouselNext className="right-2 bg-background/50 hover:bg-background/70 border-none" />
        </Carousel>
      </div>

      {/* Desktop Grid View */}
      <div className="hidden md:grid grid-cols-3 gap-4">
        {photos.map((_photo, index) => (
          <div
            key={index}
            className="relative w-full overflow-hidden rounded-xl cursor-pointer"
            onClick={() => handleImageClick(index)}
          >
            {/* TODO: Add family photo image (desktop) */}
            {/* <Image
              src={_photo.src}
              alt={_photo.alt}
              width={_photo.width}
              height={_photo.height}
              className="h-auto w-full transition-transform hover:scale-105 rounded-xl object-cover"
              sizes="33vw"
              placeholder="blur"
              blurDataURL={getShimmerDataUrl(_photo.width, _photo.height)}
            /> */}
          </div>
        ))}
      </div>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent
          className="max-w-5xl w-full p-0 overflow-hidden border-none bg-transparent shadow-none"
          showCloseButton={false}
        >
          <DialogTitle className="sr-only">Photo Gallery</DialogTitle>
          <div className="relative w-full">
            <Carousel
              opts={{
                startIndex: initialSlide,
                loop: true,
              }}
              className="w-full"
            >
              <CarouselContent>
                {photos.map((_photo, index) => (
                  <CarouselItem key={index}>
                    <div className="relative w-full h-[80vh] flex items-center justify-center">
                      {/* TODO: Add family photo image (lightbox) */}
                      {/* <Image
                        src={_photo.src}
                        alt={_photo.alt}
                        fill
                        className="object-contain"
                        sizes="100vw"
                        priority={index === initialSlide}
                        placeholder="blur"
                        blurDataURL={getShimmerDataUrl(1200, 800)}
                      /> */}
                    </div>
                  </CarouselItem>
                ))}
              </CarouselContent>
              <CarouselPrevious className="left-4 bg-background/50 hover:bg-background/70 border-none text-foreground" />
              <CarouselNext className="right-4 bg-background/50 hover:bg-background/70 border-none text-foreground" />
            </Carousel>
          </div>
        </DialogContent>
      </Dialog>

      {/* TODO: Add caption back when photos are restored */}
      {/* <figcaption className="text-sm text-muted-foreground">
        A few personal photos from Alistair.
      </figcaption> */}
    </figure>
  );
}
