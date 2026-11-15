import { ExternalLinkIcon, Maximize2Icon } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

interface FigmaEmbedProps {
  /**
   * Full Figma prototype URL (design or prototype).
   * Example: https://www.figma.com/proto/ABC123/Foresty?node-id=...
   */
  url: string;

  /**
   * Optional title shown in the embed header bar.
   * @default "Figma Prototype"
   */
  title?: string;

  /**
   * Height of the embed iframe in pixels.
   * @default 500
   */
  height?: number;

  /**
   * Optional className overrides for the container.
   */
  className?: string;
}

/**
 * Converts a full Figma URL into the standard Figma embed iframe URL.
 */
function buildFigmaEmbedUrl(url: string): string {
  const encoded = encodeURIComponent(url);
  return `https://www.figma.com/embed?embed_host=share&url=${encoded}`;
}

export default function FigmaEmbed({
  url,
  title = "Figma Prototype",
  height = 500,
  className,
}: FigmaEmbedProps) {
  const embedUrl = buildFigmaEmbedUrl(url);

  return (
    <div
      className={cn(
        "my-6 overflow-hidden rounded-xl border border-border/50 bg-card shadow-sm",
        className,
      )}
    >
      {/* Header bar */}
      <div className="flex items-center justify-between border-b border-border/50 bg-muted/30 px-4 py-2.5">
        <div className="flex items-center gap-2">
          <span className="flex size-6 items-center justify-center rounded-md bg-muted ring-1 ring-border/50">
            <svg
              viewBox="0 0 24 24"
              className="size-4"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
              <circle cx="8.5" cy="8.5" r="1.5" />
              <path d="M21 15l-5-5L5 21" />
            </svg>
          </span>
          <span className="text-sm font-medium text-foreground">{title}</span>
          <span className="hidden text-xs text-muted-foreground sm:inline">
            — Interactive prototype
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <Button
            variant="ghost"
            size="sm"
            className="h-7 gap-1.5 px-2 text-xs text-muted-foreground hover:text-foreground"
            asChild
          >
            <a href={url} target="_blank" rel="noopener noreferrer">
              <Maximize2Icon className="size-3.5" />
              <span className="hidden sm:inline">Fullscreen</span>
            </a>
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="h-7 gap-1.5 px-2 text-xs text-muted-foreground hover:text-foreground"
            asChild
          >
            <a href={url} target="_blank" rel="noopener noreferrer">
              <ExternalLinkIcon className="size-3.5" />
              <span className="hidden sm:inline">Open</span>
            </a>
          </Button>
        </div>
      </div>

      {/* Embed iframe */}
      <div className="relative">
        <iframe
          src={embedUrl}
          width="100%"
          height={height}
          allowFullScreen
          sandbox="allow-scripts allow-forms allow-same-origin allow-popups"
          title={title}
          className="block w-full border-0"
          loading="lazy"
        />
      </div>
    </div>
  );
}
