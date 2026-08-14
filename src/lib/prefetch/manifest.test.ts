import { describe, expect, test } from "bun:test";
import {
  buildPrefetchManifest,
  collectCardCoverImages,
  collectRouteImageSources,
  extractFrontmatterImages,
  extractJsxPropImages,
  extractMarkdownImages,
  isShowOnPortfolio,
  optimizeImages,
  toOptimizedUrl,
} from "./manifest";

describe("extractMarkdownImages", () => {
  test("returns URLs from single-line markdown images", () => {
    const mdx = "See ![cover](/images/blog/x/cover.jpg) below.";
    expect(extractMarkdownImages(mdx)).toEqual(["/images/blog/x/cover.jpg"]);
  });

  test("handles alt text that spans multiple lines", () => {
    const mdx = `![BukSU becomes an Institutional Hub for the ASEAN P2A Hackathon
  2026](/images/blog/hackathon/asean_hackathon.jpg)`;
    expect(extractMarkdownImages(mdx)).toEqual([
      "/images/blog/hackathon/asean_hackathon.jpg",
    ]);
  });

  test("extracts multiple images and ignores plain links", () => {
    const mdx =
      "[read more](/about) and ![one](/images/one.png) then ![two](/images/two.png)";
    expect(extractMarkdownImages(mdx)).toEqual([
      "/images/one.png",
      "/images/two.png",
    ]);
  });

  test("finds images nested inside anchor tags", () => {
    const mdx = `<a href="https://www.figma.com/design/abc" target="_blank" rel="noopener noreferrer">
    ![Foresty mobile app interface design in
    Figma](/images/blog/pitch-deck-competition/figma-interface-screenshot.png)
  </a>`;
    expect(extractMarkdownImages(mdx)).toEqual([
      "/images/blog/pitch-deck-competition/figma-interface-screenshot.png",
    ]);
  });

  test("returns an empty array when there are no images", () => {
    expect(extractMarkdownImages("just text [and a link](/about)")).toEqual([]);
  });

  test("returns an empty array for an empty body", () => {
    expect(extractMarkdownImages("")).toEqual([]);
  });
});

describe("extractFrontmatterImages", () => {
  test("collects every known image field, deduping repeated URLs", () => {
    const frontmatter = {
      title: "A post",
      image: "/images/blog/x/cover.jpg",
      thumbnail: "/images/blog/x/cover.jpg",
      authorAvatar: "/images/logo.png",
      imageUrl: "/images/projects/web/holy-grail.png",
      imageUrlDesktop: "/images/about/about-me-desktop.jpg",
      imageUrlMobile: "/images/about/about-me-mobile.jpg",
    };
    expect(extractFrontmatterImages(frontmatter)).toEqual([
      "/images/blog/x/cover.jpg",
      "/images/logo.png",
      "/images/projects/web/holy-grail.png",
      "/images/about/about-me-desktop.jpg",
      "/images/about/about-me-mobile.jpg",
    ]);
  });

  test("ignores non-image frontmatter fields", () => {
    expect(
      extractFrontmatterImages({
        title: "A post",
        created: "2026-04-22",
        category: "Competition",
        tags: ["AI", "Hackathon"],
      }),
    ).toEqual([]);
  });

  test("returns an empty array for empty frontmatter", () => {
    expect(extractFrontmatterImages({})).toEqual([]);
  });

  test("skips image fields with empty or non-string values", () => {
    expect(
      extractFrontmatterImages({
        image: "",
        thumbnail: null,
        imageUrl: 42,
        authorAvatar: "/images/logo.png",
      }),
    ).toEqual(["/images/logo.png"]);
  });
});

describe("toOptimizedUrl", () => {
  test("builds an encoded next/image optimizer URL for local paths", () => {
    expect(toOptimizedUrl("/images/x.jpg", 1200)).toBe(
      "/_next/image?url=%2Fimages%2Fx.jpg&w=1200&q=75",
    );
  });

  test("encodes full remote URLs", () => {
    expect(
      toOptimizedUrl(
        "https://i.ytimg.com/vi/RxAA-9p-A68/hqdefault.jpg",
        1200,
      ),
    ).toBe(
      "/_next/image?url=https%3A%2F%2Fi.ytimg.com%2Fvi%2FRxAA-9p-A68%2Fhqdefault.jpg&w=1200&q=75",
    );
  });

  test("rejects widths not in the optimizer's size list", () => {
    expect(() => toOptimizedUrl("/images/x.jpg", 999)).toThrow(
      /width must be one of/,
    );
  });
});

describe("extractJsxPropImages", () => {
  test("extracts image URLs from companyLogo and imageUrl props", () => {
    const mdx = `<CompanyMain
      companyLogo="/images/experience/buksu-logo.png"
      companyLogoAlt="BukSU logo"
    />
    <ProjectMain
      imageUrl='/images/projects/web/holy-grail.png'
      imageAlt="Holy Grail"
    />`;
    expect(extractJsxPropImages(mdx)).toEqual([
      "/images/experience/buksu-logo.png",
      "/images/projects/web/holy-grail.png",
    ]);
  });

  test("dedupes repeated image prop values", () => {
    const mdx =
      'companyLogo="/images/a.png" imageUrl="/images/a.png" companyLogo="/images/a.png"';
    expect(extractJsxPropImages(mdx)).toEqual(["/images/a.png"]);
  });

  test("ignores alt-text props and non-image props", () => {
    const mdx =
      'companyLogoAlt="/images/logo.png" imageAlt="/images/shot.png" websiteUrl="https://x.dev"';
    expect(extractJsxPropImages(mdx)).toEqual([]);
  });

  test("returns an empty array for a body with no image props", () => {
    expect(extractJsxPropImages("just some [markdown](/about) text")).toEqual(
      [],
    );
  });
});

describe("collectRouteImageSources", () => {
  test("combines frontmatter, markdown, and JSX prop images in that order", () => {
    const frontmatter = { image: "/images/cover.jpg" };
    const content = `![inline](/images/inline.jpg)
<CompanyMain companyLogo="/images/logo.png" />`;
    expect(collectRouteImageSources(frontmatter, content)).toEqual([
      "/images/cover.jpg",
      "/images/inline.jpg",
      "/images/logo.png",
    ]);
  });

  test("dedupes sources shared across frontmatter and body", () => {
    const frontmatter = { image: "/images/cover.jpg" };
    const content = "![cover](/images/cover.jpg)";
    expect(collectRouteImageSources(frontmatter, content)).toEqual([
      "/images/cover.jpg",
    ]);
  });

  test("tolerates missing frontmatter and content", () => {
    expect(collectRouteImageSources(undefined, undefined)).toEqual([]);
  });
});

describe("optimizeImages", () => {
  test("maps sources through the optimizer and dedupes identical URLs", () => {
    expect(optimizeImages(["/images/a.jpg", "/images/a.jpg"], 640)).toEqual([
      "/_next/image?url=%2Fimages%2Fa.jpg&w=640&q=75",
    ]);
  });

  test("returns an empty array for an empty source list", () => {
    expect(optimizeImages([], 1200)).toEqual([]);
  });
});

describe("isShowOnPortfolio", () => {
  test("is true only when showOnPortfolio is exactly true", () => {
    expect(isShowOnPortfolio({ showOnPortfolio: true })).toBe(true);
    expect(isShowOnPortfolio({ showOnPortfolio: false })).toBe(false);
    expect(isShowOnPortfolio({})).toBe(false);
    expect(isShowOnPortfolio(undefined)).toBe(false);
  });
});

describe("collectCardCoverImages", () => {
  test("picks the first non-empty field per item and dedupes", () => {
    const items = [
      { frontmatter: { thumbnail: "/images/a.jpg", image: "/images/a.jpg" } },
      { frontmatter: { image: "/images/b.jpg" } },
      { frontmatter: {} },
    ];
    expect(collectCardCoverImages(items, ["thumbnail", "image"])).toEqual([
      "/images/a.jpg",
      "/images/b.jpg",
    ]);
  });

  test("skips empty and non-string values", () => {
    const items = [
      { frontmatter: { imageUrl: "" } },
      { frontmatter: { imageUrl: 42 } },
      { frontmatter: { imageUrl: "/images/x.png" } },
    ];
    expect(collectCardCoverImages(items, ["imageUrl"])).toEqual([
      "/images/x.png",
    ]);
  });

  test("returns an empty array for no items", () => {
    expect(collectCardCoverImages([], ["imageUrl"])).toEqual([]);
  });
});

describe("buildPrefetchManifest", () => {
  test("assigns priorities and builds blog/project paths", () => {
    const manifest = buildPrefetchManifest({
      staticPages: [{ path: "/about" }, { path: "/" }],
      blogPosts: [{ path: "my-post", frontmatter: { image: "/i/cover.jpg" } }],
      projects: [{ path: "holy-grail" }],
    });
    expect(manifest).toEqual([
      { path: "/about", priority: 0, images: [] },
      { path: "/", priority: 0, images: [] },
      {
        path: "/blog/post/my-post",
        priority: 1,
        images: ["/_next/image?url=%2Fi%2Fcover.jpg&w=1200&q=75"],
      },
      { path: "/projects/holy-grail", priority: 2, images: [] },
    ]);
  });

  test("sorts by priority while preserving order within a wave", () => {
    const manifest = buildPrefetchManifest({
      staticPages: [],
      blogPosts: [
        { path: "a" },
        { path: "b" },
      ],
      projects: [{ path: "x" }],
    });
    expect(manifest.map((entry) => entry.path)).toEqual([
      "/blog/post/a",
      "/blog/post/b",
      "/projects/x",
    ]);
  });

  test("merges explicit card images with extracted images at the route width", () => {
    const manifest = buildPrefetchManifest({
      staticPages: [
        {
          path: "/blog",
          images: ["/images/thumb-a.jpg"],
          imageWidth: 640,
        },
      ],
      blogPosts: [],
      projects: [],
    });
    expect(manifest[0]?.images).toEqual([
      "/_next/image?url=%2Fimages%2Fthumb-a.jpg&w=640&q=75",
    ]);
  });

  test("does not mutate the input arrays", () => {
    const input = {
      staticPages: [{ path: "/about" }],
      blogPosts: [{ path: "post" }],
      projects: [{ path: "proj" }],
    };
    buildPrefetchManifest(input);
    expect(input.staticPages).toEqual([{ path: "/about" }]);
    expect(input.blogPosts).toEqual([{ path: "post" }]);
    expect(input.projects).toEqual([{ path: "proj" }]);
  });
});
