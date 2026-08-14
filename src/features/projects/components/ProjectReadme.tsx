import ReactMarkdown from "react-markdown";
import rehypeRaw from "rehype-raw";
import remarkGfm from "remark-gfm";

import Divider from "@/components/layout/Divider";
import YouTubeEmbed from "@/components/common/YouTubeEmbed";
import { getRepoReadme } from "@/actions/github";
import { parseGitHubUrl } from "@/lib/github";

type ProjectReadmeProps = {
  githubUrl?: string;
};

/**
 * Resolves a README asset URL (e.g. relative `./docs/image.png` or
 * `/assets/logo.png`) against the repo's raw content origin so images
 * and videos actually load instead of 404-ing on the portfolio domain.
 */
function resolveAssetUrl(src: string, owner: string, repo: string): string {
  if (/^(https?:)?\/\//.test(src) || src.startsWith("data:")) return src;
  const clean = src.replace(/^\.?\//, "");
  return `https://raw.githubusercontent.com/${owner}/${repo}/HEAD/${clean}`;
}

/**
 * Resolves a README link (relative `./docs/guide.md`) to the corresponding
 * GitHub blob URL so links work outside of GitHub. Returns `#anchor` and
 * absolute URLs (http(s)/mailto) untouched.
 */
function resolveLinkHref(href: string, owner: string, repo: string): string {
  if (
    /^(https?:)?\/\//.test(href) ||
    href.startsWith("mailto:") ||
    href.startsWith("#")
  ) {
    return href;
  }
  const path = href.replace(/^\.?\//, "");
  return `https://github.com/${owner}/${repo}/blob/HEAD/${path}`;
}

/**
 * Extracts a YouTube video ID from watch/shorts/embed/youtu.be URLs.
 * Returns null for non-YouTube links.
 */
function getYouTubeVideoId(href: string): string | null {
  try {
    const url = new URL(href);
    const host = url.hostname.replace(/^www\./, "").toLowerCase();

    if (host === "youtu.be") {
      return url.pathname.slice(1) || null;
    }
    if (host.endsWith("youtube.com")) {
      if (url.pathname === "/watch") {
        return url.searchParams.get("v");
      }
      const match =
        url.pathname.match(/\/embed\/([\w-]+)/) ||
        url.pathname.match(/\/shorts\/([\w-]+)/) ||
        url.pathname.match(/\/live\/([\w-]+)/);
      if (match?.[1]) return match[1];
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * react-markdown passes the raw hast node to custom components. Helper to
 * detect the "thumbnail link" pattern `[![alt](img)](https://youtu.be/...)`
 * so we can turn it into a playable embed instead of a static link.
 */
function hasImageChild(node: unknown): boolean {
  const children = (node as { children?: unknown[] })?.children ?? [];
  return children.some(
    (child) => (child as { tagName?: string })?.tagName === "img",
  );
}

function getImageAlt(node: unknown): string {
  const children = (node as { children?: unknown[] })?.children ?? [];
  const img = children.find(
    (child) => (child as { tagName?: string })?.tagName === "img",
  );
  return (
    (img as { properties?: { alt?: string } })?.properties?.alt ??
    "Project video preview"
  );
}

/**
 * Renders the root README.md of a project's GitHub repository on the
 * project detail page, styled with the same `markdown-body` stylesheet
 * GitHub uses (github-markdown-css). Returns null when there is no repo
 * link or the README cannot be fetched, so the section silently disappears.
 */
export default async function ProjectReadme({ githubUrl }: ProjectReadmeProps) {
  if (!githubUrl) return null;

  const parsed = parseGitHubUrl(githubUrl);
  if (!parsed) return null;

  const readme = await getRepoReadme(parsed.owner, parsed.repo);
  if (!readme) return null;

  const { owner, repo } = parsed;

  return (
    <>
      <Divider plain={true} />
      {/* README fills the page content area edge-to-edge like GitHub's repo
          page — left-aligned text, images full-width. No max-w or mx-auto so
          it doesn't look like a narrow centered box. */}
      <div className="w-full px-4 md:px-6 xl:px-12">
        <h3 className="mb-4 text-sm font-medium text-foreground">README</h3>
        <div className="markdown-body">
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            rehypePlugins={[rehypeRaw]}
            components={{
              // READMEs typically open with "# Title". The page already has
              // an h1 (the project title), so demote README h1s to h2 to
              // keep exactly one h1 per page. Also covers raw <h1> from
              // rehype-raw since components apply to raw HTML nodes too.
              h1: ({ children }) => <h2>{children}</h2>,
              a: ({ node, href, children }) => {
                if (typeof href === "string" && href.length > 0) {
                  const videoId = getYouTubeVideoId(href);

                  // `[![alt](thumb)](youtube-link)` → inline playable embed
                  if (videoId && hasImageChild(node)) {
                    return (
                      <span className="my-4 block w-full">
                        <YouTubeEmbed
                          embedUrl={`https://www.youtube.com/embed/${videoId}`}
                          alt={getImageAlt(node)}
                          className="aspect-video w-full overflow-hidden rounded-xl"
                        />
                      </span>
                    );
                  }

                  const resolved = resolveLinkHref(href, owner, repo);
                  const isAnchor = resolved.startsWith("#");

                  return (
                    <a
                      href={resolved}
                      target={isAnchor ? undefined : "_blank"}
                      rel={isAnchor ? undefined : "noopener noreferrer"}
                    >
                      {children}
                    </a>
                  );
                }

                return <span>{children}</span>;
              },
              img: ({ src, alt }) => {
                if (typeof src !== "string" || !src) return null;

                // Plain <img> since README images are remote (raw.githubusercontent.com)
                // and shouldn't go through next/image's optimizer.
                return (
                  <img
                    src={resolveAssetUrl(src, owner, repo)}
                    alt={alt || "Project repository image"}
                    loading="lazy"
                  />
                );
              },
              video: ({ src, poster, ...rest }) => {
                // Keep rendering the <video> even without a `src` attribute so
                // the `<video controls><source src="..."></video>` pattern
                // (URL on <source> children) still works.
                return (
                  <video
                    {...rest}
                    src={
                      typeof src === "string" && src
                        ? resolveAssetUrl(src, owner, repo)
                        : undefined
                    }
                    poster={
                      typeof poster === "string" && poster
                        ? resolveAssetUrl(poster, owner, repo)
                        : undefined
                    }
                    controls
                    preload="metadata"
                    className="my-4 w-full rounded-xl"
                  />
                );
              },
              source: ({ src, ...rest }) => {
                if (typeof src !== "string" || !src) return null;

                return (
                  <source {...rest} src={resolveAssetUrl(src, owner, repo)} />
                );
              },
            }}
          >
            {readme}
          </ReactMarkdown>
        </div>
      </div>
    </>
  );
}
