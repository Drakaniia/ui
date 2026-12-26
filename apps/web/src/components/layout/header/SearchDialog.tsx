"use client";

import { searchPosts } from "@/actions/search";
import type { SearchResult } from "@/types/search";
import { useDebounce } from "@/hooks/useDebounce";
import { highlightMatches, trackEvent } from "@/lib/utils";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { MoonStarIcon, SearchIcon, SunMediumIcon } from "lucide-react";
import { useTheme } from "next-themes";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";

import ContrastIcon from "./ContrastIcon";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@drakaniia/ui/command";
import { MENU_LINKS, SOCIAL_COMMAND_LINKS } from "./search/constants";
import { CommandLinkGroup } from "./search/CommandLinkGroup";
import { CommandMenuFooter } from "./search/CommandMenuFooter";

/**
 * The full command menu (CMDK) dialog, including its search state.
 *
 * Kept separate from the trigger button so the heavy cmdk / react-markdown
 * chunk is only downloaded the first time the user actually opens it.
 */
export default function SearchDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const router = useRouter();
  const { setTheme } = useTheme();
  const queryClient = useQueryClient();

  // Search state
  const [searchTerm, setSearchTerm] = useState("");
  const debouncedSearchTerm = useDebounce(searchTerm, 300);
  const [searchHistory, setSearchHistory] = useState<string[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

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
      onOpenChange(false);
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
    [onOpenChange, router],
  );

  const { data, isFetching, isError, refetch } = useQuery({
    queryKey: ["search", debouncedSearchTerm],
    queryFn: () => searchPosts(debouncedSearchTerm),
    enabled: debouncedSearchTerm.length >= 2,
    retry: false,
  });
  const pending = debouncedSearchTerm !== searchTerm;
  const displayedResults = pending ? [] : (data ?? []);

  const handleResultClick = (slug: string) => {
    // Add to history
    if (searchTerm && !searchHistory.includes(searchTerm)) {
      setSearchHistory((prev) => [searchTerm, ...prev].slice(0, 5));
    }
    handleOpenLink(`/blog/post/${slug}`);
  };

  // Handle theme switching from the command menu
  const createThemeHandler = useCallback(
    (theme: "light" | "dark" | "system") => () => {
      onOpenChange(false);
      trackEvent({
        name: "command_menu_action",
        properties: { action: "change_theme", theme },
      });
      setTheme(theme);
    },
    [onOpenChange, setTheme],
  );

  return (
    <CommandDialog
      title="Search the portfolio"
      description="Find pages and posts or switch themes."
      className="rounded-xl border-solid shadow-xl sm:max-w-xl [&_[data-slot=dialog-close]]:top-1 [&_[data-slot=dialog-close]]:right-1 [&_[data-slot=dialog-close]]:grid [&_[data-slot=dialog-close]]:size-10 [&_[data-slot=dialog-close]]:place-items-center"
      open={open}
      onOpenChange={(open) => {
        onOpenChange(open);
        if (!open) {
          queryClient.removeQueries({
            queryKey: ["search", debouncedSearchTerm],
          });
          setSearchTerm("");
        }
      }}
    >
      <CommandInput
        ref={inputRef}
        value={searchTerm ?? ""}
        onValueChange={setSearchTerm}
        className="pr-9 text-base sm:text-sm"
        placeholder="Search pages and posts…"
        aria-label="Search pages and posts"
      />

      <CommandList className="h-[min(24rem,55dvh)] max-h-[calc(100dvh-7rem)] overscroll-contain py-1">
        <CommandLinkGroup
          heading="Menu"
          links={MENU_LINKS}
          onLinkSelect={handleOpenLink}
        />
        <CommandSeparator />
        {isFetching && !pending && (
          <div className="flex items-center justify-center p-4">
            <div className="border-border h-6 w-6 animate-spin rounded-full border-b-2" />
            <span className="text-muted-foreground ml-2 text-sm">
              Searching...
            </span>
          </div>
        )}

        {isError && !pending && (
          <div className="flex flex-col items-center justify-center p-4">
            <div className="text-sm text-destructive">
              Couldn’t search posts.
            </div>
            <button
              type="button"
              className="mt-2 text-sm font-medium text-muted-foreground underline"
              onClick={() => void refetch()}
            >
              Retry
            </button>
          </div>
        )}

        {!isFetching && !isError && !pending && (
          <CommandEmpty>No results found.</CommandEmpty>
        )}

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
            {displayedResults.map((result: SearchResult) => (
              <CommandItem
                key={result.slug}
                value={result.title}
                keywords={[debouncedSearchTerm]}
                onSelect={() => handleResultClick(result.slug)}
                className="cursor-pointer rounded-md transition-colors"
              >
                <div className="w-full min-w-0 space-y-1 text-left wrap-anywhere">
                  <h3 className="text-foreground text-base font-semibold">
                    {highlightMatches(result.title || "", searchTerm)}
                  </h3>
                  <p className="text-muted-foreground line-clamp-2 text-sm">
                    {highlightMatches(result.description || "", searchTerm)}
                  </p>
                  {result.category && (
                    <span className="text-xs text-muted-foreground">
                      {result.category}
                    </span>
                  )}
                </div>
              </CommandItem>
            ))}
          </CommandGroup>
        )}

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
      </CommandList>

      <CommandMenuFooter />
    </CommandDialog>
  );
}
