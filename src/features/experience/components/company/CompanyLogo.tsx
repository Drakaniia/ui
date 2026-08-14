import Image from "next/image";
import { cn, getShimmerDataUrl } from "@/lib/utils";

type CompanyLogoProps = {
  className?: string;
  companyLogo?: string;
  companyLogoAlt?: string;
  companyName: string;
};

export default function CompanyLogo({
  className,
  companyLogo,
  companyLogoAlt,
  companyName,
}: CompanyLogoProps) {
  if (!companyLogo) {
    return null;
  }

  return (
    <Image
      src={companyLogo}
      alt={companyLogoAlt || companyName}
      width={384}
      height={384}
      priority
      className={cn(
        "size-20 rounded-lg bg-background corner-squircle border border-black/10 dark:border-white/10 object-cover md:size-16",
        className,
      )}
      // Request a high-res source so wide screenshots cropped to the square
      // box by object-cover are downscaled (crisp) instead of upscaled (blurry).
      sizes="(max-width: 768px) 320px, 256px"
      placeholder="blur"
      blurDataURL={getShimmerDataUrl(384, 384)}
    />
  );
}
