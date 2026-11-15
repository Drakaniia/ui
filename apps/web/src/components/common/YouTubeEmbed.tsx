import { cn } from "@/lib/ui/cn";

type YouTubeEmbedProps = {
  embedUrl: string;
  alt: string;
  className?: string;
};

/**
 * Direct YouTube iframe embed.
 *
 * The iframe is always rendered inside a fixed `aspect-video` container, so
 * the player's own thumbnail shows immediately, the video plays in place, and
 * the page layout never shifts when the video is clicked/played.
 */
export default function YouTubeEmbed({
  embedUrl,
  alt,
  className,
}: YouTubeEmbedProps) {
  return (
    <div
      className={cn(
        "relative aspect-video w-full overflow-hidden bg-black",
        className,
      )}
    >
      <iframe
        src={embedUrl}
        title={alt}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        referrerPolicy="strict-origin-when-cross-origin"
        allowFullScreen
        loading="lazy"
        className="absolute inset-0 h-full w-full border-0"
      />
    </div>
  );
}
