"use client";

import { useState } from "react";
import { Collapsible } from "radix-ui";

import { ChevronsUpDownIcon } from "@/components/common/ChevronsUpDownIcon";

/**
 * Full-width "Show more / Show less" trigger for the contributions list. The
 * entire section row is clickable and the chevrons morph between up/down
 * states as the list expands instead of rotating or blinking.
 */
export function ShowMoreToggle() {
  const [open, setOpen] = useState(false);

  return (
    <div className="screen-line-top -mt-px">
      <Collapsible.Trigger asChild>
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          className="flex w-full items-center justify-center gap-2 py-4 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent/50 hover:text-foreground"
        >
          <span>{open ? "Show less" : "Show more"}</span>
          <ChevronsUpDownIcon isOpen={open} className="size-4" />
        </button>
      </Collapsible.Trigger>
    </div>
  );
}
