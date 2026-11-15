"use client";

import { trackEvent } from "@/lib/utils";
import { SearchIcon } from "lucide-react";
import dynamic from "next/dynamic";
import { useState } from "react";
import { useHotkeys } from "react-hotkeys-hook";

import { Button } from "@/components/ui/button";
import { Kbd, KbdGroup } from "@/components/ui/kbd";

const SearchDialog = dynamic(() => import("./SearchDialog"), {
  ssr: false,
  loading: () => null,
});

/**
 * SearchButton Component
 *
 * Lightweight trigger that opens a command menu (CMDK) dialog. The dialog
 * itself is dynamically imported so cmdk + markdown rendering never ship in
 * the initial page bundle. Supports Cmd+K / Ctrl+K / / to open.
 */
export function Search({ enableHotkeys = true }: { enableHotkeys?: boolean }) {
  const [open, setOpen] = useState(false);

  // Toggle command menu with keyboard shortcuts (only register once)
  useHotkeys(
    "mod+k, slash",
    (e) => {
      e.preventDefault();
      setOpen((prevOpen) => {
        if (!prevOpen) {
          trackEvent({
            name: "open_command_menu",
            properties: {
              method: "keyboard",
              key: e.key === "/" ? "/" : e.metaKey ? "cmd+k" : "ctrl+k",
            },
          });
        }
        return !prevOpen;
      });
    },
    { enabled: enableHotkeys },
  );

  return (
    <>
      {/* Trigger Button with macOS-style keyboard shortcut badge */}
      <Button
        data-slot="command-menu-trigger"
        variant="ghost"
        size="sm"
        className="gap-1.5 border-none px-1.5 text-muted-foreground will-change-[scale] select-none"
        aria-label="Search"
        onClick={() => {
          setOpen(true);
          trackEvent({
            name: "open_command_menu",
            properties: { method: "click" },
          });
        }}
      >
        <SearchIcon />
        <span className="font-sans text-sm/4 font-medium sm:hidden">
          Search…
        </span>
        <KbdGroup className="hidden gap-0.75 sm:in-[.os-macos_&]:flex">
          <Kbd className="w-5 min-w-auto">⌘</Kbd>
          <Kbd className="w-5 min-w-auto">K</Kbd>
        </KbdGroup>
        <KbdGroup className="hidden gap-0.75 sm:not-[.os-macos_&]:flex">
          <Kbd>Ctrl</Kbd>
          <Kbd className="w-5 min-w-auto">K</Kbd>
        </KbdGroup>
      </Button>

      {open && <SearchDialog open={open} onOpenChange={setOpen} />}
    </>
  );
}

export default Search;
