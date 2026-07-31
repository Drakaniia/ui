import { about, webApps } from "@/.source/server";
import { createContentSource } from "@/lib/content/fumadocs";
import type { ProjectType } from "@/features/projects/types/ProjectType";
import { formatDate } from "@/lib/utils";

export const aboutSource = createContentSource("/about", about);
export const webAppsSource = createContentSource("/about/web-apps", webApps);

export function GET_WEB_APPS(): ProjectType[] {
  return webAppsSource.getPages().map((page, index) => {
    const data = page.data as unknown as ProjectType;
    return {
      id: index,
      title: data.title,
      description: data.description,
      category: data.category,
      imageUrl: data.imageUrl,
      imageAlt: data.imageAlt,
      featured: data.featured,
      showOnPortfolio: data.showOnPortfolio,
      websiteUrl: data.websiteUrl,
      githubUrl: data.githubUrl,
      videoEmbedUrl: data.videoEmbedUrl,
      videoEmbedAlt: data.videoEmbedAlt,
      techStacks: data.techStacks,
      fromDate: data.fromDate ? formatDate(data.fromDate, "MM/yyyy") : "",
      toDate: data.toDate ? formatDate(data.toDate, "MM/yyyy") : "",
      weight: data.weight,
      slug: page.slugs.join("/"),
    };
  });
}
