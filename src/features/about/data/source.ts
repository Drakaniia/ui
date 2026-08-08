import { about, projects } from "@/.source/server";
import { createContentSource } from "@/lib/content/fumadocs";
import type { ProjectType } from "@/features/projects/types/ProjectType";
import { formatDate } from "@/lib/utils";

export const aboutSource = createContentSource("/about", about);
const projectsSource = createContentSource("/projects", projects);

// Projects featured on the About page — matches the story in experience.md
const ABOUT_PROJECT_SLUGS = [
  "holy-grail",
  "haven-space",
  "scholar-track",
  "magic",
  "ees-ams",
];

export function GET_WEB_APPS(): ProjectType[] {
  return projectsSource
    .getPages()
    .filter((page) => ABOUT_PROJECT_SLUGS.includes(page.slugs.join("/")))
    .map((page, index) => {
      const data = page.data as unknown as ProjectType;
      return {
        id: index,
        title: data.title,
        description: data.description,
        category: data.category,
        imageUrl: data.imageUrl ?? "",
        imageAlt: data.imageAlt ?? "",
        featured: data.featured,
        showOnPortfolio: data.showOnPortfolio,
        websiteUrl: data.websiteUrl,
        githubUrl: data.githubUrl,
        videoEmbedUrl: data.videoEmbedUrl,
        videoEmbedAlt: data.videoEmbedAlt,
        techStacks: data.techStacks,
        fromDate: data.fromDate ? formatDate(data.fromDate, "MM/yyyy") : "",
        toDate:
          data.toDate === "Present" || !data.toDate
            ? "Present"
            : formatDate(data.toDate, "MM/yyyy"),
        weight: data.weight,
        comingSoon: data.comingSoon,
        slug: page.slugs.join("/"),
      };
    });
}
