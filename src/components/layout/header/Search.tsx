"use client";

import { searchPosts } from "@/actions/search";
import type { SearchResult } from "@/types/search";
import { useDebounce } from "@/hooks/useDebounce";
import {
  highlightMatches,
  renderMarkdownContent,
  trackEvent,
} from "@/lib/utils";
import { cn } from "@/lib/utils";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { MoonStarIcon, SearchIcon, SunMediumIcon } from "lucide-react";
import { useTheme } from "next-themes";
import { useRouter } from "next/navigation";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { useHotkeys } from "react-hotkeys-hook";

import ContrastIcon from "./ContrastIcon";
import { Button } from "@/components/ui/button";
import { Kbd, KbdGroup } from "@/components/ui/kbd";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command";
import { MENU_LINKS, SOCIAL_COMMAND_LINKS } from "./search/constants";
import { CommandLinkGroup } from "./search/CommandLinkGroup";
import { CommandMenuFooter } from "./search/CommandMenuFooter";

/**
 * SearchButton Component
 *
 * Displays a search button that triggers a command menu (CMDK) dialog.
 * Supports keyboard shortcuts (Cmd+K / Ctrl+K / /) to open.
 */
export function Search({ enableHotkeys = true }: { enableHotkeys?: boolean }) {
  const router = useRouter();
  const { setTheme } = useTheme();
  const [open, setOpen] = useState(false);
  const queryClient = useQueryClient();

  // Search state
  const [searchTerm, setSearchTerm] = useState("");
  const debouncedSearchTerm = useDebounce(searchTerm, 300);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const [error, setError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);
  const [searchHistory, setSearchHistory] = useState<string[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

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

  // Analytics for search
  useEffect(() => {
    if (debouncedSearchTerm.length >= 2) {
      trackEvent({
        name: "command_menu_search",
        properties: {
          query: debouncedSearchTerm,
          query_length: debouncedSearchTerm.length,
        },
      });
    }
  }, [debouncedSearchTerm]);

  // Handle navigation from the command menu
  const handleOpenLink = useCallback(
    (href: string, openInNewTab = false) => {
      setOpen(false);
      trackEvent({
        name: "command_menu_action",
        properties: {
          action: "navigate",
          href,
          open_in_new_tab: openInNewTab,
        },
      });

      if (openInNewTab) {
        window.open(href, "_blank", "noopener");
      } else {
        router.push(href);
      }
    },
    [router],
  );

  // Search Query
  const { data: searchResults, isLoading } = useQuery({
    queryKey: ["search", debouncedSearchTerm],
    queryFn: async () => {
      if (!debouncedSearchTerm) return [];
      try {
        setError(null);
        return await searchPosts(debouncedSearchTerm);
      } catch (err) {
        setError("Failed to search posts. Please try again.");
        throw err;
      }
    },
    enabled: !!debouncedSearchTerm && debouncedSearchTerm.length >= 2,
    retry: retryCount,
  });

  const displayedResults = searchResults || [];

  const handleResultClick = (slug: string) => {
    // Add to history
    if (searchTerm && !searchHistory.includes(searchTerm)) {
      setSearchHistory((prev) => [searchTerm, ...prev].slice(0, 5));
    }
    handleOpenLink(`/blog/post/${slug}`);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (
      e.key === "Enter" &&
      selectedIndex >= 0 &&
      displayedResults.length > 0
    ) {
      const result = displayedResults[selectedIndex];
      if (result) {
        handleResultClick(result.slug);
      }
    }
  };

  // Handle theme switching from the command menu
  const createThemeHandler = useCallback(
    (theme: "light" | "dark" | "system") => () => {
      setOpen(false);
      trackEvent({
        name: "command_menu_action",
        properties: { action: "change_theme", theme },
      });
      setTheme(theme);
    },
    [setTheme],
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

      {/* Command Menu Dialog */}
      <CommandDialog
        open={open}
        onOpenChange={(open) => {
          setOpen(open);
          if (!open) {
            queryClient.removeQueries({
              queryKey: ["search", debouncedSearchTerm],
            });
            setSearchTerm("");
            setSelectedIndex(-1);
            setError(null);
            setRetryCount(0);
          }
        }}
      >
        <CommandInput
          ref={inputRef}
          value={searchTerm ?? ""}
          onValueChange={setSearchTerm}
          onKeyDown={handleKeyDown}
          placeholder="Type a command or search..."
          aria-label="Search blog posts"
        />

        <CommandList className="min-h-80 supports-timeline-scroll:scroll-fade-y">
          {isLoading && (
            <div className="flex items-center justify-center p-4">
              <div className="border-border h-6 w-6 animate-spin rounded-full border-b-2" />
              <span className="text-muted-foreground ml-2 text-sm">
                Searching...
              </span>
            </div>
          )}

          {error && (
            <div className="flex flex-col items-center justify-center p-4">
              <div className="text-sm text-red-500">{error}</div>
              {retryCount < 3 && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="mt-2"
                  onClick={() => setRetryCount((prev) => prev + 1)}
                >
                  Retry
                </Button>
              )}
            </div>
          )}

          {!isLoading && !error && (
            <>
              <CommandEmpty>No results found.</CommandEmpty>

              {searchHistory.length > 0 && !searchTerm && (
                <CommandGroup heading="Recent Searches">
                  {searchHistory.map((term, index) => (
                    <CommandItem
                      key={index}
                      value={term}
                      onSelect={() => setSearchTerm(term)}
                      className="flex items-center gap-2"
                    >
                      <SearchIcon className="text-foreground size-4" />
                      {term}
                    </CommandItem>
                  ))}
                </CommandGroup>
              )}

              {displayedResults?.length > 0 && (
                <CommandGroup heading="Search Results">
                  {displayedResults.map(
                    (result: SearchResult, index: number) => (
                      <CommandItem
                        key={result.slug}
                        value={result.title}
                        onSelect={() => handleResultClick(result.slug)}
                        className={cn(
                          "mt-2 cursor-pointer rounded-sm px-4 py-5 transition-colors dark:hover:bg-background/50",
                          index === selectedIndex && "bg-background/50",
                        )}
                      >
                        <div className="space-y-2 w-full">
                          <h3 className="text-foreground text-lg font-semibold">
                            {highlightMatches(result.title || "", searchTerm)}
                          </h3>
                          <p className="text-foreground mt-1 text-sm">
                            {highlightMatches(
                              result.description || "",
                              searchTerm,
                            )}
                          </p>
                          <div className="text-foreground mt-2 text-sm leading-relaxed line-clamp-2">
                            {result.content &&
                              renderMarkdownContent({
                                content: result.content,
                              }).map((element, index) =>
                                typeof element === "string" ? (
                                  <React.Fragment key={index}>
                                    {highlightMatches(element, searchTerm)}
                                  </React.Fragment>
                                ) : (
                                  <span key={index}>{element}</span>
                                ),
                              )}
                          </div>
                          {result.category && (
                            <div className="mt-2 flex items-center gap-2">
                              <span className="text-muted-foreground text-xs">
                                Category:
                              </span>
                              <span className="text-foreground rounded-full px-2 py-1 text-xs">
                                {result.category}
                              </span>
                            </div>
                          )}
                        </div>
                      </CommandItem>
                    ),
                  )}
                </CommandGroup>
              )}

              <CommandSeparator />

              {/* Navigation Links */}
              <CommandLinkGroup
                heading="Menu"
                links={MENU_LINKS}
                onLinkSelect={handleOpenLink}
              />

              <CommandSeparator />

              {/* Social Links */}
              <CommandLinkGroup
                heading="Social Links"
                links={SOCIAL_COMMAND_LINKS}
                onLinkSelect={handleOpenLink}
              />

              <CommandSeparator />

              {/* Theme Options */}
              <CommandGroup heading="Theme">
                <CommandItem
                  keywords={["theme"]}
                  onSelect={createThemeHandler("light")}
                >
                  <SunMediumIcon />
                  Light
                </CommandItem>
                <CommandItem
                  keywords={["theme"]}
                  onSelect={createThemeHandler("dark")}
                >
                  <MoonStarIcon />
                  Dark
                </CommandItem>
                <CommandItem
                  keywords={["theme"]}
                  onSelect={createThemeHandler("system")}
                >
                  <ContrastIcon className="size-4" />
                  Auto
                </CommandItem>
              </CommandGroup>
            </>
          )}
        </CommandList>

        <CommandMenuFooter />
      </CommandDialog>
    </>
  );
}

export default Search;
