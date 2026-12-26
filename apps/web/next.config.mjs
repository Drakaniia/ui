import { createMDX } from "fumadocs-mdx/next";
import bundleAnalyzer from "@next/bundle-analyzer";

const withBundleAnalyzer = bundleAnalyzer({
  enabled: process.env.ANALYZE === "true",
});

const isDev = process.env.NODE_ENV === "development";
const scriptSrcAllowances = [
  "'self'",
  "'unsafe-inline'",
  isDev ? "'unsafe-eval'" : "",
  "https://vercel.live",
  "https://www.googletagmanager.com",
  "https://platform.twitter.com",
  "https://challenges.cloudflare.com",
]
  .filter(Boolean)
  .join(" ");

/** @type {import('next').NextConfig} */
const config = {
  reactStrictMode: true,
  experimental: {
    optimizePackageImports: [
      "@visx/curve",
      "@visx/event",
      "@visx/grid",
      "@visx/responsive",
      "@visx/scale",
      "@visx/shape",
      "motion",
    ],
  },
  // @drakaniia/ui ships TypeScript source from the workspace.
  transpilePackages: ["@drakaniia/ui"],
  async redirects() {
    if (!isDev) return [];
    return [{ source: "/", destination: "/ui", permanent: false }];
  },
  async rewrites() {
    // Set UI_APP_URL in production to the deployed apps/ui origin (avoids a self-rewrite loop).
    const uiOrigin =
      process.env.UI_APP_URL || (isDev ? "http://localhost:3001" : "");
    if (!uiOrigin) return [];
    const origin = uiOrigin.replace(/\/$/, "");
    return [
      { source: "/ui", destination: `${origin}/ui` },
      { source: "/ui/:path*", destination: `${origin}/ui/:path*` },
    ];
  },
  images: {
    formats: ["image/avif", "image/webp"],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    minimumCacheTTL: 2678400,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "pbs.twimg.com",
      },
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: "https",
        hostname: "i.ytimg.com",
      },
      {
        protocol: "https",
        hostname: "img.youtube.com",
      },
      {
        protocol: "https",
        hostname: "unavatar.io",
      },
      {
        protocol: "https",
        hostname: "drakaniia.com",
      },
      {
        protocol: "https",
        hostname: "www.drakaniia.com",
      },
    ],
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
          {
            key: "X-Frame-Options",
            value: "DENY",
          },
          {
            key: "X-DNS-Prefetch-Control",
            value: "on",
          },
          {
            key: "Strict-Transport-Security",
            value: "max-age=31536000; includeSubDomains",
          },
          {
            key: "Permissions-Policy",
            value:
              "camera=(), microphone=(), geolocation=(), interest-cohort=()",
          },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
          {
            key: "Content-Security-Policy",
            value: [
              "default-src 'self'",
              `script-src ${scriptSrcAllowances}`,
              "style-src 'self' 'unsafe-inline'",
              "img-src 'self' data: https: blob:",
              "font-src 'self' data:",
              "connect-src 'self' https://vercel.live https://*.google-analytics.com https://www.googletagmanager.com https://i.ytimg.com https://www.youtube-nocookie.com https://cdn.syndication.twimg.com https://api.github.com https://drakaniia.com https://www.drakaniia.com https://challenges.cloudflare.com",
              "frame-src 'self' https://www.youtube.com https://www.youtube-nocookie.com https://platform.twitter.com https://www.figma.com https://www.behance.net https://drive.google.com https://challenges.cloudflare.com",
              "frame-ancestors 'none'",
              "base-uri 'self'",
              "form-action 'self'",
            ].join("; "),
          },
        ],
      },
      {
        source: "/api/:path*",
        headers: [
          { key: "Access-Control-Allow-Credentials", value: "true" },
          { key: "Access-Control-Allow-Origin", value: "https://drakaniia.com" },
          { key: "Access-Control-Allow-Methods", value: "GET,DELETE,PATCH,POST,PUT" },
          { key: "Access-Control-Allow-Headers", value: "X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version" },
        ]
      }
    ];
  },
};
const withMDX = createMDX({
  configPath: "./src/source.config.ts",
});
export default withBundleAnalyzer(withMDX(config));
