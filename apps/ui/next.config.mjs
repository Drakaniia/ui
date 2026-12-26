import { createMDX } from "fumadocs-mdx/next";

/** @type {import('next').NextConfig} */
const config = {
  basePath: "/ui",
  reactStrictMode: true,
  // @drakaniia/ui ships TypeScript source from the workspace.
  transpilePackages: ["@drakaniia/ui"],
  // ts-morph (props tables) must stay a runtime require, not bundled.
  serverExternalPackages: ["typescript", "ts-morph"],
  async rewrites() {
    return [{ source: "/docs/:path*.md", destination: "/llms.mdx/docs/:path*" }];
  },
  async headers() {
    return [
      { source: "/(.*)", headers: [{ key: "X-Content-Type-Options", value: "nosniff" }] },
      {
        source: "/r/:path*",
        headers: [
          { key: "Access-Control-Allow-Origin", value: "*" },
          { key: "Cache-Control", value: "public, max-age=300, stale-while-revalidate=86400" },
        ],
      },
      // Versioned snapshots never change; the later rule wins for the same key.
      {
        source: "/r/v/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
    ];
  },
};

export default createMDX()(config);
