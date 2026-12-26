import Contact from "@/components/layout/main/Contact";
import { DocsLayout } from "@/components/fuma/DocsLayout";
import { DocsBody, DocsPage } from "@/components/fuma/DocsPage";
import Title from "@/components/layout/main/Title";
import Divider from "@/components/layout/Divider";
import { HEAD } from "@/lib/config";
import { aboutSource } from "@/features/about/data/source";
import { getBaseUrl } from "@/lib/utils";
import { getMDXComponents } from "@/mdx-components";
import type { HeadType } from "@/types";
import type { TableOfContents } from "fumadocs-core/toc";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { ComponentType } from "react";
import Web from "@/features/about/components/Web";
import Intro from "@/features/about/components/Intro";
import LastModified from "@/components/common/LastModified";
import ImageWithLoader from "@/components/common/ImageWithLoader";

// Validate SEO configuration to ensure all required fields are present
// This helps catch missing or incomplete SEO setup early
if (!HEAD || HEAD.length === 0) {
  console.error("âš ï¸ HEAD configuration is missing or empty");
}

// Define the current page for SEO configuration
const PAGE = "About";

// Get SEO configuration for the current page from the HEAD array
const page = HEAD.find((page: HeadType) => page.page === PAGE) as HeadType;

// Configure comprehensive metadata for SEO and social sharing
// This includes all necessary meta tags for search engines and social media platforms
export const metadata: Metadata = {
  title: page.title,
  description: page.description,
  metadataBase: new URL(getBaseUrl()),
  alternates: {
    canonical: getBaseUrl(page.slug),
  },
  openGraph: {
    title: page.title,
    description: page.description,
    url: getBaseUrl(page.slug),
    type: "profile",
  },
  twitter: {
    card: "summary_large_image",
    title: page.title,
    description: page.description,
  },
};

type MDXPageData = {
  body: ComponentType<{ code: unknown; components?: unknown }>;
  toc?: TableOfContents;
  title?: string;
  description?: string;
  imageUrl?: string;
  imageUrlDesktop?: string;
  imageUrlMobile?: string;
  imageAlt?: string;
  lastModified?: string | number | Date;
};

export default async function AboutMePage() {
  const page = aboutSource.getPage(["about"]);
  if (!page) notFound();

  const pageData = page.data as MDXPageData;
  const MDX = pageData.body;
  const title = pageData.title;
  // Same portrait the Contact/footer section shows, so the banner and the
  // page footer read as one figure. Only one image is needed across
  // breakpoints.
  const defaultImage = "/images/about/profile-banner.webp";
  const portraitImage =
    pageData.imageUrlDesktop ?? pageData.imageUrl ?? defaultImage;
  const imageAlt =
    pageData.imageAlt ??
    "Alistair Ybanez, a Software Engineer based in Bislig City, Surigao del Sur";

  return (
    <>
      <Divider short={true} />
      <div className="mx-auto flex flex-col">
        {/* Banner: the same decorative texture the Contact/footer section
            uses, painted as a CSS background so it never enters the layout or
            competes for LCP. The portrait sits on top, contained inside a
            fixed-height box and pinned to the bottom edge, so the photo's own
            top margin becomes the spacing above the figure. */}
        <div
          className="relative w-full overflow-hidden bg-cover bg-center bg-background"
          style={{ backgroundImage: 'url("/images/background.webp")' }}
        >
          <div className="relative mx-auto h-56 w-full max-w-3xl sm:h-64 md:h-72">
            <ImageWithLoader
              alt={imageAlt}
              src={portraitImage}
              fill
              className="object-contain object-bottom"
              sizes="(max-width: 768px) 100vw, 768px"
              priority
              fetchPriority="high"
            />
          </div>
        </div>
        <Divider short={true} />
        <Title
          as="h1"
          title={title ?? "Hello, I'm Alistair"}
          textStyleClassName="text-3xl font-semibold md:text-4xl"
          gridId="grid-about"
        />
        <Divider plain={true} />
        <div className="border-border relative min-h-52 max-w-full">
          <DocsLayout
            tree={aboutSource.pageTree}
            containerProps={{ className: "relative bg-transparent" }}
          >
            <DocsPage
              toc={pageData.toc}
              tableOfContent={{ bannerEnabled: false }}
            >
              <DocsBody prose={false}>
                <MDX
                  code={MDX}
                  components={{ ...getMDXComponents(), Web, Intro }}
                />
              </DocsBody>
            </DocsPage>
          </DocsLayout>
        </div>
      </div>
      <Divider short={true} />
      <LastModified
        lastModified={pageData.lastModified ?? new Date().toISOString()}
      />
      <Divider short={true} />
      <Contact />
      <Divider short={true} borderBottom={false} />
    </>
  );
}
