import type { TableOfContents } from "fumadocs-core/toc";
import { AnchorProvider, type AnchorProviderProps } from "fumadocs-core/toc";
import { cn } from "@/lib/utils";
import { Text } from "lucide-react";
import { type ComponentProps, lazy, type ReactNode } from "react";
import type { StyleWithCssVars } from "@/lib/ui/css-vars";
import { docsCopy } from "./docs-copy";
import { EditOnGitHub } from "./DocsArticle";
import {
  Breadcrumb,
  type BreadcrumbProps,
  Footer,
  type FooterProps,
  LastUpdate,
  DocsPageArticle,
  DocsPageBody,
  DocsTOCPopover,
  DocsTOCPopoverContent,
  DocsTOCPopoverTrigger,
} from "./DocsPageClient";
import { TOCItems, type TOCProps, TOCScrollArea, DocsTOC } from "./DocsTOC";
import DotsBackground from "@/components/common/BackgroundDots";

export {
  DocsBody,
  DocsDescription,
  DocsTitle,
  EditOnGitHub,
  withArticle,
} from "./DocsArticle";

const ClerkTOCItems = lazy(() =>
  import("fumadocs-ui/components/toc/clerk").then((mod) => ({
    default: mod.TOCItems,
  })),
);

function slot<T extends { enabled?: boolean; component?: ReactNode }>(
  options: T | undefined | false,
  defaultComponent: ReactNode,
): ReactNode {
  if (!options || options.enabled === false) return null;
  if (options.component) return options.component;
  return defaultComponent;
}

type TableOfContentOptions = Omit<TOCProps, "items" | "children"> &
  Pick<AnchorProviderProps, "single"> & {
    enabled: boolean;
    component: ReactNode;

    /**
     * @defaultValue 'normal'
     */
    style?: "normal" | "clerk";
  };

type TableOfContentPopoverOptions = Omit<TableOfContentOptions, "single">;

interface EditOnGitHubOptions extends Omit<
  ComponentProps<"a">,
  "href" | "children"
> {
  owner: string;
  repo: string;

  /**
   * SHA or ref (branch or tag) name.
   *
   * @defaultValue main
   */
  sha?: string;

  /**
   * File path in the repo
   */
  path: string;
}

interface BreadcrumbOptions extends BreadcrumbProps {
  enabled: boolean;
  component: ReactNode;

  /**
   * Show the full path to the current page
   *
   * @defaultValue false
   * @deprecated use `includePage` instead
   */
  full?: boolean;
}

interface FooterOptions extends FooterProps {
  enabled: boolean;
  component: ReactNode;
}

export interface DocsPageProps {
  toc?: TableOfContents;

  /**
   * Extend the page to fill all available space
   *
   * @defaultValue false
   */
  full?: boolean;

  /**
   * Enable prose styling
   *
   * @defaultValue true
   */
  prose?: boolean;

  tableOfContent?: Partial<TableOfContentOptions>;
  tableOfContentPopover?: Partial<TableOfContentPopoverOptions>;

  /**
   * Replace or disable breadcrumb
   */
  breadcrumb?: Partial<BreadcrumbOptions>;

  /**
   * Footer navigation, you can disable it by passing `false`
   */
  footer?: Partial<FooterOptions>;

  editOnGithub?: EditOnGitHubOptions;
  lastUpdate?: Date | string | number;

  container?: ComponentProps<"div">;
  article?: ComponentProps<"article">;
  children: ReactNode;
  showDotsBackground?: boolean;
  tocTriggerClassName?: string;
  headerHeight?: "sm" | "md";
}

export function DocsPage({
  toc = [],
  full = false,
  prose = true,
  editOnGithub,
  tableOfContentPopover: {
    enabled: tocPopoverEnabled,
    component: tocPopoverReplace,
    ...tocPopoverOptions
  } = {},
  tableOfContent: {
    enabled: tocEnabled,
    component: tocReplace,
    ...tocOptions
  } = {},
  showDotsBackground = true,
  tocTriggerClassName,
  headerHeight = "sm",
  ...props
}: DocsPageProps) {
  const isTocRequired =
    toc.length > 0 ||
    tocOptions.footer !== undefined ||
    tocOptions.header !== undefined;

  // disable TOC on full mode, you can still enable it with `enabled` option.
  tocEnabled ??= !full && isTocRequired;

  tocPopoverEnabled ??=
    toc.length > 0 ||
    tocPopoverOptions.header !== undefined ||
    tocPopoverOptions.footer !== undefined;

  const bodyStyle = {
    "--fd-tocnav-height": !tocPopoverEnabled ? "0px" : undefined,
    ...props.container?.style,
  } satisfies StyleWithCssVars<"--fd-tocnav-height">;

  return (
    <AnchorProvider toc={toc} single={tocOptions.single}>
      <DocsPageBody
        {...props.container}
        className={cn(props.container?.className)}
        style={bodyStyle}
      >
        {slot(
          { enabled: tocPopoverEnabled, component: tocPopoverReplace },
          <DocsTOCPopover className="h-10">
            <DocsTOCPopoverTrigger
              className={cn("mx-auto w-full max-w-7xl", tocTriggerClassName)}
              items={toc}
            />
            <DocsTOCPopoverContent
              className={cn("mx-auto w-full max-w-7xl", tocTriggerClassName)}
            >
              {tocPopoverOptions.header}
              <TOCScrollArea className="px-4 md:px-6">
                {tocPopoverOptions.style === "clerk" ? (
                  <ClerkTOCItems />
                ) : (
                  <TOCItems items={toc} prose={prose} />
                )}
              </TOCScrollArea>
              {tocPopoverOptions.footer}
            </DocsTOCPopoverContent>
          </DocsTOCPopover>,
        )}
        <DocsPageArticle
          {...props.article}
          prose={prose}
          className={cn(
            full || !tocEnabled ? "mx-auto max-w-7xl" : "mx-auto max-w-7xl",
            props.article?.className,
          )}
        >
          {showDotsBackground && (
            <DotsBackground
              gridId="company-main"
              className={cn(
                "text-gray-200/80 h-28",
                headerHeight === "md" ? "sm:h-24" : "sm:h-16",
              )}
              fadeBottomMask
            />
          )}
          {slot(props.breadcrumb, <Breadcrumb {...props.breadcrumb} />)}
          {props.children}
          <div role="none" className="flex-1" />
          <div className="mx-auto flex w-full max-w-7xl flex-row flex-wrap items-center justify-between gap-4 empty:hidden">
            {editOnGithub && (
              <EditOnGitHub
                href={`https://github.com/${editOnGithub.owner}/${editOnGithub.repo}/blob/${editOnGithub.sha}/${editOnGithub.path.startsWith("/") ? editOnGithub.path.slice(1) : editOnGithub.path}`}
              />
            )}
            {props.lastUpdate && (
              <LastUpdate date={new Date(props.lastUpdate)} />
            )}
          </div>
          {slot(props.footer, <Footer items={props.footer?.items} />)}
        </DocsPageArticle>
      </DocsPageBody>
      {slot(
        { enabled: tocEnabled, component: tocReplace },
        <DocsTOC
          bannerEnabled={tocOptions.bannerEnabled}
          bannerImage={tocOptions.bannerImage}
        >
          {tocOptions.header}
          <h3 className="text-foreground inline-flex items-center gap-1.5 text-sm">
            <Text className="size-4" />
            {docsCopy.toc}
          </h3>
          <TOCScrollArea>
            {tocOptions.style === "clerk" ? (
              <ClerkTOCItems />
            ) : (
              <TOCItems
                items={toc}
                prose={prose}
                compact={!(tocOptions.bannerEnabled ?? true)}
              />
            )}
          </TOCScrollArea>
          {tocOptions.footer}
        </DocsTOC>,
      )}
    </AnchorProvider>
  );
}
