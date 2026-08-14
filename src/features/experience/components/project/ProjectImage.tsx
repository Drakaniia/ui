import Image from "next/image";
import { getShimmerDataUrl } from "@/lib/utils";

export function ProjectImage({
  imageUrl,
  imageAlt,
}: {
  imageUrl: string;
  imageAlt: string;
}) {
  return (
    <Image
      alt={imageAlt}
      src={imageUrl}
      width={384}
      height={384}
      className="size-24 rounded-md object-cover"
      // High-res source so object-cover crops a downscaled image instead of
      // stretching a tiny one (keeps wide screenshots sharp in the square box).
      sizes="384px"
      priority
      placeholder="blur"
      blurDataURL={getShimmerDataUrl(384, 384)}
    />
  );
}
