import ReactMarkdown from "react-markdown";
import rehypeRaw from "rehype-raw";
import remarkGfm from "remark-gfm";

import Divider from "@/components/layout/Divider";
import { getRepoReadme } from "@/actions/github";
import { parseGitHubUrl } from "@/lib/github";
import "@/styles/markdown.css";

type ProjectReadmeProps = {
  githubUrl?: string;
};

/**
 * Resolves a relative README asset URL (e.g. `./docs/image.png`) against the
 * repo's raw content origin so images actually load on the portfolio domain.
 */
function resolveAssetUrl(src: string, owner: string, repo: string): string {
  if (/^(https?:)?\/\//.test(src) || src.startsWith("data:")) return src;
  const clean = src.replace(/^\.?\//, "");
  return `https://raw.githubusercontent.com/${owner}/${repo}/HEAD/${clean}`;
}

/**
 * Resolves a relative README link (e.g. `./docs/guide.md`) to the
 * corresponding GitHub blob URL so links work outside of GitHub.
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
 * Renders the root README.md of a project's GitHub repository on the project
 * detail page, styled with GitHub's own markdown stylesheet. The page's main
 * container is text-center by default, so the section is explicitly
 * left-aligned to read like a repo page. Returns null when there is no repo
 * link or the README cannot be fetched.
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
      <div className="w-full px-4 text-left md:px-6 xl:px-12">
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
              a: ({ href, children }) => {
                if (typeof href === "string" && href.length > 0) {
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

                // Plain <img> since README images are remote
                // (raw.githubusercontent.com) and shouldn't go through
                // next/image's optimizer.
                return (
                  <img
                    src={resolveAssetUrl(src, owner, repo)}
                    alt={alt || "Project repository image"}
                    loading="lazy"
                  />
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
