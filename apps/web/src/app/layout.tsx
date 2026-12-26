import "@/styles/globals.css";

import type { Metadata, Viewport } from "next";
import type { Person, WebSite, WithContext } from "schema-dts";

import Script from "next/script";
import { Providers } from "@/components/layout/Providers";
import Header from "@/components/layout/Header";
import { SkipLink } from "@/components/layout/main/SkipLink";
import {
  AUTHOR,
  FAVICONS,
  HEAD,
  KEYWORDS,
  META_THEME_COLORS,
  OPEN_GRAPH,
  PALETTE_CSS,
  SITE_INFO,
} from "@/lib/config";

import { getBaseUrl } from "@/lib/utils";
import type { HeadType } from "@/types";
import { GeistMono } from "geist/font/mono";
import { GeistSans } from "geist/font/sans";
import Footer from "@/components/layout/Footer";
import { TrackPageView } from "@/features/home/components/TrackPageView";
import { SessionTracker } from "@/features/home/components/SessionTracker";

import { ScrollToTop } from "@/components/layout/main/ScrollToTop";

// Fonts
export const fontSans = GeistSans;
export const fontMono = GeistMono;

// Type definitions
interface RootLayoutProps {
  children: React.ReactNode;
}

// Generates JSON-LD structured data for the website
function getWebSiteJsonLd(): WithContext<WebSite> {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_INFO.name,
    url: SITE_INFO.url,
    alternateName: [SITE_INFO.alternateName],
  };
}

// Generates JSON-LD structured data for the person/professional
function getPersonJsonLd(): WithContext<Person> {
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    name: AUTHOR.name,
    url: SITE_INFO.url,
    image: OPEN_GRAPH.image,
    jobTitle: "AI Engineer & Design Engineer",
    description:
      "AI Engineer & Design Engineer building full-stack applications with AI.",
    sameAs: [AUTHOR.threadsUrl, AUTHOR.githubUrl].filter(Boolean),
    knowsAbout: [
      "React",
      "Next.js",
      "TypeScript",
      "Swift",
      "C#",
      "C++",
      "Tailwind CSS",
      "Web Development",
      "AI Engineering",
      "Design Engineering",
      "Full-Stack Development",
    ],
  };
}

// Constants
const CURRENT_PAGE = "Home"; // Define the current page for SEO configuration

// SEO configuration
const currentPageSEO = HEAD.find(
  (page: HeadType) => page.page === CURRENT_PAGE,
) as HeadType; // Get SEO configuration for the current page from the HEAD array

// Viewport configuration
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: META_THEME_COLORS.light,
};

// Metadata configuration
export const metadata: Metadata = {
  title: {
    default:
      currentPageSEO?.title ?? "Alistair | AI Engineer & Design Engineer",
    template: "%s | Alistair",
  },
  generator: AUTHOR.name,
  applicationName: SITE_INFO.name,
  description: currentPageSEO?.description,
  referrer: "origin-when-cross-origin",
  keywords: (KEYWORDS ?? []).join(", "),

  // Author information
  authors: [
    {
      name: AUTHOR.name,
      url: AUTHOR.threadsUrl,
    },
  ],
  creator: AUTHOR.name,
  publisher: AUTHOR.name,

  // URL configurations
  metadataBase: new URL(getBaseUrl()),
  alternates: {
    canonical: getBaseUrl(),
    types: {
      "application/rss+xml": `${getBaseUrl("/rss.xml")}`,
    },
    languages: {
      "en-US": getBaseUrl(),
      "x-default": getBaseUrl(),
    },
  },

  // Apple web app configuration
  appleWebApp: {
    title: currentPageSEO?.title ?? "",
    statusBarStyle: "default",
    capable: true,
  },

  // Search engine configuration
  robots: {
    index: true,
    follow: true,
  },

  // Favicon configuration
  icons: FAVICONS,

  // OpenGraph metadata for social media sharing
  openGraph: {
    type: "website",
    locale: "en",
    url: getBaseUrl(),
    title: currentPageSEO?.title,
    description: currentPageSEO?.description,
    siteName: currentPageSEO?.title,
    images: [
      {
        url: OPEN_GRAPH.image,
        width: 1200,
        height: 630,
        alt: currentPageSEO?.title ?? "",
        type: "image/png",
      },
    ],
  },

  // Twitter card metadata
  twitter: {
    card: "summary_large_image",
    title: currentPageSEO?.title,
    description: currentPageSEO?.description,
    images: [
      {
        url: OPEN_GRAPH.twitterImage,
        width: 1200,
        height: 675,
        alt: currentPageSEO?.title,
        type: "image/png",
      },
    ],
  },
};

const darkModeScript = `
  try {
    if (localStorage.theme === 'dark' || ((!('theme' in localStorage) || localStorage.theme === 'system') && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
      document.querySelector('meta[name="theme-color"]').setAttribute('content', '${META_THEME_COLORS.dark}')
    }
  } catch (_) {}

  try {
    if (/(Mac|iPhone|iPod|iPad)/i.test(navigator.platform)) {
      document.documentElement.classList.add('os-macos')
    }
  } catch (_) {}
`;

const GA_MEASUREMENT_ID = "G-9FGZ2QWHX7";

// Root layout component
export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html
      lang="en"
      className={`${fontSans.variable} ${fontMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        {/* Early connection hints for third-party origins the site actually
            loads from: YouTube embeds & thumbnails (blog posts) and GA.
            Saving the DNS+TLS round-trip keeps embeds snappy. */}
        <link rel="preconnect" href="https://i.ytimg.com" />
        <link rel="preconnect" href="https://www.youtube-nocookie.com" />
        <link rel="preconnect" href="https://www.googletagmanager.com" />

        {/* Brand accent swatches, sourced from the site config so the whole
            palette can be re-themed from one file. tokens.css derives the
            heatmap ramp, links and highlights from these variables. */}
        <style
          // biome-ignore lint/security/noDangerouslySetInnerHtml: Injecting palette custom properties
          dangerouslySetInnerHTML={{ __html: PALETTE_CSS }}
        />

        {/* Inline theme bootstrap — runs before first paint to avoid a flash.
            The redundant base64 duplicate was removed so `data:` could be
            dropped from the production script-src CSP. */}
        <script
          type="text/javascript"
          // biome-ignore lint/security/noDangerouslySetInnerHtml: Injecting script for theme handling
          dangerouslySetInnerHTML={{ __html: darkModeScript }}
        />
        <script
          type="application/ld+json"
          // biome-ignore lint/security/noDangerouslySetInnerHtml: Injecting JSON-LD for SEO
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(getWebSiteJsonLd()).replace(/</g, "\\u003c"),
          }}
        />
        <script
          type="application/ld+json"
          // biome-ignore lint/security/noDangerouslySetInnerHtml: Injecting JSON-LD for SEO
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(getPersonJsonLd()).replace(/</g, "\\u003c"),
          }}
        />
      </head>
      <body suppressHydrationWarning>
        <Script
          src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`}
          strategy="afterInteractive"
        />
        <Script id="google-analytics" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', '${GA_MEASUREMENT_ID}');
          `}
        </Script>
        <SkipLink />
        <Providers>
          <TrackPageView />
          <SessionTracker />
          <div className="mx-auto min-h-screen w-full overflow-x-clip">
            <Header />
            <main
              id="main-content"
              className="mx-auto max-w-5xl w-full text-center border-x border-edge"
            >
              {children}
            </main>
            <Footer />
            <ScrollToTop />
          </div>
        </Providers>
      </body>
    </html>
  );
}
