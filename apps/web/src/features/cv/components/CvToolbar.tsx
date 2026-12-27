"use client";

import { Button } from "@drakaniia/ui/button";
import { DownloadIcon, ExternalLinkIcon, PrinterIcon } from "lucide-react";
import { CV_PDF_DOWNLOAD_NAME, CV_PDF_PUBLIC_PATH } from "../config/cv-extras";

interface CvToolbarProps {
  projectCount: number;
  hasPdf: boolean;
}

export function CvToolbar({ projectCount, hasPdf }: CvToolbarProps) {
  return (
    <div
      data-cv-print-hide=""
      className="sticky top-(--header-height) z-30 flex flex-wrap items-center justify-between gap-3 border-b border-edge bg-background/95 px-4 py-3 backdrop-blur-md sm:px-6"
    >
      <div className="flex items-center gap-2 text-xs text-muted-foreground sm:text-sm">
        <span
          aria-hidden="true"
          className="size-2 rounded-full bg-emerald-500/80"
        />
        <span>Live CV · synced with portfolio ({projectCount} projects)</span>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {hasPdf && (
          <>
            <Button asChild size="sm" className="gap-1.5">
              <a href={CV_PDF_PUBLIC_PATH} download={CV_PDF_DOWNLOAD_NAME}>
                <DownloadIcon className="size-4" />
                Download PDF
              </a>
            </Button>
            <Button asChild variant="outline" size="sm" className="gap-1.5">
              <a
                href={CV_PDF_PUBLIC_PATH}
                target="_blank"
                rel="noopener noreferrer"
              >
                <ExternalLinkIcon className="size-4" />
                Open Full PDF
              </a>
            </Button>
          </>
        )}
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="gap-1.5"
          onClick={() => window.print()}
        >
          <PrinterIcon className="size-4" />
          Print
        </Button>
      </div>
    </div>
  );
}
