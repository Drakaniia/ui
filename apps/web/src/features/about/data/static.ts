import type { PhotoType } from "../types/PhotoType";

export function GET_FAMILY_PHOTOS(): PhotoType[] {
  return [
    {
      src: "/images/about/about_me_01.jpg",
      width: 750,
      height: 881,
      alt: "Alistair in a personal photo",
    },
    {
      src: "/images/about/about_me_02.jpg",
      width: 750,
      height: 881,
      alt: "Alistair in a personal photo",
    },
    {
      src: "/images/about/about_me_03.jpg",
      width: 750,
      height: 881,
      alt: "Alistair in a personal photo",
    },
  ];
}
