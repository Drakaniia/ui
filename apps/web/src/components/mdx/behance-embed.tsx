import { ExternalLinkIcon, PaletteIcon, FileTextIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@drakaniia/ui/button";

interface BehanceEmbedProps {
  /**
   * Full Behance gallery URL — opens in a new tab as "View Full Case Study".
   */
  url: string;

  /**
   * Google Drive PDF URL to embed inline via iframe.
   * Example: https://drive.google.com/file/d/ABC123/view?usp=sharing
   */
  pdfUrl?: string;

  /**
   * Optional title shown in the embed header bar.
   * @default "Case Study"
   */
  title?: string;

  /**
   * Height of the embed area in pixels.
   * @default 500
   */
  height?: number;

  /**
   * Optional className overrides for the container.
   */
  className?: string;
}

/**
 * Converts a Google Drive file URL into the preview embed URL.
 * Handles: /file/d/FILE_ID/view, /file/d/FILE_ID/preview, etc.
 */
function buildGoogleDriveEmbedUrl(url: string): string | null {
  try {
    const parsed = new URL(url);
    // Pattern: /file/d/{fileId}/{action}
    const match = parsed.pathname.match(/\/file\/d\/([^/]+)/);
    if (!match) return null;
    return `https://drive.google.com/file/d/${match[1]}/preview`;
  } catch {
    return null;
  }
}

export default function BehanceEmbed({
  url,
  pdfUrl,
  title = "Case Study",
  height = 500,
  className,
}: BehanceEmbedProps) {
  const driveEmbedUrl = pdfUrl ? buildGoogleDriveEmbedUrl(pdfUrl) : null;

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
            <FileTextIcon className="size-4 text-muted-foreground" />
          </span>
          <span className="text-sm font-medium text-foreground">{title}</span>
          <span className="hidden text-xs text-muted-foreground sm:inline">
            — PDF case study
          </span>
        </div>

        <Button
          variant="ghost"
          size="sm"
          className="h-10 gap-1.5 px-2 text-xs text-muted-foreground hover:text-foreground"
          asChild
        >
          <a href={url} target="_blank" rel="noopener noreferrer">
            <PaletteIcon className="size-3.5" />
            <span className="sr-only sm:not-sr-only">View on Behance</span>
            <ExternalLinkIcon className="size-3.5" />
          </a>
        </Button>
      </div>

      {/* Content area */}
      <div className="relative">
        {driveEmbedUrl ? (
          <>
            <iframe
              src={driveEmbedUrl}
              width="100%"
              height={height}
              allow="autoplay"
              allowFullScreen
              title={title}
              className="block w-full border-0"
              loading="lazy"
            />
            {/* Bottom CTA overlay */}
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent px-2 pb-3 pt-12 sm:p-6">
              <Button
                variant="secondary"
                size="lg"
                className="h-auto min-h-11 max-w-full gap-2 whitespace-normal text-center shadow-lg backdrop-blur-sm"
                asChild
              >
                <a href={url} target="_blank" rel="noopener noreferrer">
                  <PaletteIcon className="size-4" />
                  View on Behance
                  <ExternalLinkIcon className="size-3.5" />
                </a>
              </Button>
            </div>
          </>
        ) : (
          <div
            className="flex size-full flex-col items-center justify-center gap-4 px-6 text-center"
            style={{ height }}
          >
            <div className="flex size-16 items-center justify-center rounded-2xl bg-muted ring-1 ring-border/50">
              <PaletteIcon className="size-8 text-muted-foreground/60" />
            </div>
            <div className="space-y-1">
              <p className="text-sm font-medium text-foreground">{title}</p>
              <p className="text-xs text-muted-foreground">
                Case study PDF not available for inline preview.
              </p>
            </div>
            <Button
              variant="outline"
              size="sm"
              className="h-auto min-h-11 max-w-full gap-2 whitespace-normal text-center"
              asChild
            >
              <a href={url} target="_blank" rel="noopener noreferrer">
                <ExternalLinkIcon className="size-3.5" />
                View on Behance
              </a>
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
