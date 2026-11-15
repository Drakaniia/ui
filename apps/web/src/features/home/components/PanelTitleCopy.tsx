"use client";

import { LinkIcon } from "lucide-react";
import { cn, getBaseUrl } from "@/lib/utils";

export function PanelTitleCopy({
  id,
  className,
  ...props
}: Omit<React.ComponentProps<"button">, "id"> & {
  id: string;
}) {
  const handleCopy = async () => {
    const url = `${getBaseUrl()}#${id}`;
    await navigator.clipboard.writeText(url);
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      className={cn(
        "absolute top-1 ml-1 inline-flex size-7 shrink-0 items-center justify-center rounded-md border-none text-muted-foreground opacity-0 transition-opacity hover:text-foreground group-hover/panel-title:opacity-100",
        className,
      )}
      aria-label={`Copy link to ${id} section`}
      {...props}
    >
      <LinkIcon className="size-4" />
    </button>
  );
}
