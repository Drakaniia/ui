import { projects } from "@/.source/server";
import { createContentSource } from "@/lib/content/fumadocs";
import { formatDate } from "@/lib/utils";
import type { ProjectType } from "@/features/projects/types/ProjectType";

// --- Featured Apps ---
export const featuredAppsSource = createContentSource("/projects", projects);

export function GET_FEATURED_APPS(): ProjectType[] {
  return featuredAppsSource
    .getPages()
    .map((page, index) => {
      const data = page.data as unknown as ProjectType;
      return {
        id: index, // or use page.url as id if needed unique string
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
        comingSoon: data.comingSoon,
        slug: page.slugs.join("/"),
      };
    })
    .filter((project) => project.featured === true)
    .sort((a, b) => (b.weight ?? 0) - (a.weight ?? 0));
}
