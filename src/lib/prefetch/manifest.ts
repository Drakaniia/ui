/**
 * Pure helpers for building the prefetch manifest.
 *
 * Image extraction is regex-based on purpose: an audit of the site's MDX content
 * (see prefetch-all-pages-spec.md §5.1a) found zero `<Image>`/`<img>` tags and
 * zero image `import`s — every image is either a frontmatter field or a plain
 * markdown `![alt](url)` reference.
 */

/** Matches markdown images, including alts that span multiple lines. */
const MARKDOWN_IMAGE_RE = /!\[[\s\S]*?\]\(([^)]+)\)/g;

/**
 * Returns the URLs of every markdown image in an MDX body, in document order.
 * Plain links (`[text](url)`) are ignored.
 */
export function extractMarkdownImages(mdx: string): string[] {
  // The capture group is mandatory in MARKDOWN_IMAGE_RE.
  return [...mdx.matchAll(MARKDOWN_IMAGE_RE)].map((match) => match[1]!);
}

/** Frontmatter fields across all MDX collections that hold image paths. */
const IMAGE_FRONTMATTER_FIELDS = [
  "image",
  "thumbnail",
  "authorAvatar",
  "imageUrl",
  "imageUrlDesktop",
  "imageUrlMobile",
] as const;

/**
 * Returns the image URLs declared in MDX frontmatter, in field order, with
 * duplicate URLs removed (e.g. `image` and `thumbnail` often share a path).
 * Non-image fields and empty/non-string values are ignored.
 */
export function extractFrontmatterImages(
  frontmatter: Record<string, unknown>,
): string[] {
  const images: string[] = [];
  const seen = new Set<string>();
  for (const field of IMAGE_FRONTMATTER_FIELDS) {
    const value = frontmatter[field];
    if (typeof value !== "string" || value.trim() === "") continue;
    if (seen.has(value)) continue;
    seen.add(value);
    images.push(value);
  }
  return images;
}

/** Widths the next/image optimizer accepts (imageSizes + deviceSizes). */
const OPTIMIZER_WIDTHS = new Set([
  16, 32, 48, 64, 96, 128, 256, 384, 640, 750, 828, 1080, 1200, 1920,
]);

/**
 * Builds a next/image optimizer URL so background preloads download a
 * downscaled image instead of the full-size original.
 */
export function toOptimizedUrl(src: string, width: number): string {
  if (!OPTIMIZER_WIDTHS.has(width)) {
    throw new Error(
      `width must be one of ${[...OPTIMIZER_WIDTHS].sort((a, b) => a - b).join(", ")}`,
    );
  }
  return `/_next/image?url=${encodeURIComponent(src)}&w=${width}&q=75`;
}

/** Width used for listing card covers and logos. */
export const CARD_IMAGE_WIDTH = 640;

/** Width used for page heroes and in-article images. */
export const ARTICLE_IMAGE_WIDTH = 1200;

/** Matches image URLs passed as JSX prop values (single- or double-quoted). */
const JSX_IMAGE_PROP_RE =
  /(?:companyLogo|imageUrl|imageUrlDesktop|imageUrlMobile)=["']([^"']+)["']/g;

/**
 * Returns the image URLs referenced as JSX prop values (`companyLogo="…"`,
 * `imageUrl="…"`) in an MDX body, in document order, with duplicates removed.
 * Alt-text and non-image props are ignored.
 */
export function extractJsxPropImages(source: string): string[] {
  const images: string[] = [];
  const seen = new Set<string>();
  for (const match of source.matchAll(JSX_IMAGE_PROP_RE)) {
    const url = match[1]!;
    if (seen.has(url)) continue;
    seen.add(url);
    images.push(url);
  }
  return images;
}

function dedupeStrings(values: string[]): string[] {
  const seen = new Set<string>();
  return values.filter((value) => {
    if (seen.has(value)) return false;
    seen.add(value);
    return true;
  });
}

/**
 * Returns every raw image source for a route — frontmatter fields, markdown
 * images, then JSX prop values — in stable order with duplicates removed.
 */
export function collectRouteImageSources(
  frontmatter: Record<string, unknown> | undefined,
  content: string | undefined,
): string[] {
  return dedupeStrings([
    ...extractFrontmatterImages(frontmatter ?? {}),
    ...extractMarkdownImages(content ?? ""),
    ...extractJsxPropImages(content ?? ""),
  ]);
}

/**
 * Maps raw image sources through the next/image optimizer at a given width,
 * deduping the resulting URLs.
 */
export function optimizeImages(
  sources: string[],
  width: number,
): string[] {
  return dedupeStrings(sources.map((source) => toOptimizedUrl(source, width)));
}

/**
 * A project is public (and therefore prefetchable) only when its frontmatter
 * opts in with `showOnPortfolio: true` — mirrors `getProjects()`.
 */
export function isShowOnPortfolio(
  frontmatter: Record<string, unknown> | undefined,
): boolean {
  return frontmatter?.["showOnPortfolio"] === true;
}

/**
 * Collects listing-page card cover images from many posts/projects, taking the
 * first non-empty value among the given frontmatter fields for each item, with
 * duplicates removed. Returns raw sources; optimize them with `optimizeImages`.
 */
export function collectCardCoverImages(
  items: { frontmatter?: Record<string, unknown> }[],
  fields: readonly string[],
): string[] {
  const seen = new Set<string>();
  const sources: string[] = [];
  for (const item of items) {
    for (const field of fields) {
      const value = item.frontmatter?.[field];
      if (typeof value !== "string" || value.trim() === "") continue;
      if (seen.has(value)) continue;
      seen.add(value);
      sources.push(value);
      break;
    }
  }
  return sources;
}

export type PrefetchPriority = 0 | 1 | 2;

export type PrefetchManifestEntry = {
  path: string;
  priority: PrefetchPriority;
  images: string[];
};

export type ManifestPageSource = {
  /** Full route path for static pages; the slug for posts and projects. */
  path: string;
  frontmatter?: Record<string, unknown>;
  content?: string;
  /** Extra raw image sources beyond frontmatter/MDX (e.g. listing card covers). */
  images?: string[];
  /** Width to optimize images at (defaults to ARTICLE_IMAGE_WIDTH). */
  imageWidth?: number;
};

export type BuildPrefetchManifestInput = {
  staticPages: ManifestPageSource[];
  blogPosts: ManifestPageSource[];
  projects: ManifestPageSource[];
};

function toManifestEntry(
  source: ManifestPageSource,
  path: string,
  priority: PrefetchPriority,
): PrefetchManifestEntry {
  const sources = dedupeStrings([
    ...(source.images ?? []),
    ...collectRouteImageSources(source.frontmatter, source.content),
  ]);
  return {
    path,
    priority,
    images: optimizeImages(
      sources,
      source.imageWidth ?? ARTICLE_IMAGE_WIDTH,
    ),
  };
}

/**
 * Assembles the prefetch manifest from static pages (priority 0), blog posts
 * (priority 1, `/blog/post/{slug}`), and projects (priority 2,
 * `/projects/{slug}`), sorted by priority with stable order within a wave.
 */
export function buildPrefetchManifest(
  input: BuildPrefetchManifestInput,
): PrefetchManifestEntry[] {
  const routes: PrefetchManifestEntry[] = [
    ...input.staticPages.map((page) => toManifestEntry(page, page.path, 0)),
    ...input.blogPosts.map((post) =>
      toManifestEntry(post, `/blog/post/${post.path}`, 1),
    ),
    ...input.projects.map((project) =>
      toManifestEntry(project, `/projects/${project.path}`, 2),
    ),
  ];
  return routes.sort((a, b) => a.priority - b.priority);
}
