import type { BaseLayoutProps } from "fumadocs-ui/layouts/shared";

export function baseOptions(): BaseLayoutProps {
  return {
    nav: { title: "@drakaniia/ui" },
    githubUrl: "https://github.com/Drakaniia/ui",
    links: [{ text: "Docs", url: "/docs", active: "nested-url" }],
  };
}
