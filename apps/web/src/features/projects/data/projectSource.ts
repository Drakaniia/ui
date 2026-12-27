import { projects } from "@/.source/server";
import { createContentSource } from "@/lib/content/fumadocs";
import type { ProjectType } from "../types/ProjectType";
import type { ProjectFrontmatter } from "../types/ProjectFrontmatter";
import { formatDate, parseDate } from "@/lib/utils";

export const projectsSource = createContentSource("/projects", projects);

type Page = ReturnType<typeof projectsSource.getPages>[number];

function getProject(page: Page, index: number): ProjectType {
  const data = page.data as unknown as ProjectFrontmatter;

  return {
    id: index,
    title: data.title,
    description: data.description,
    imageUrl: data.imageUrl ?? "",
    imageAlt: data.imageAlt ?? "",
    fromDate: formatDate(data.fromDate, "MM/yyyy"),
    toDate:
      data.toDate === "Present"
        ? "Present"
        : formatDate(data.toDate, "MM/yyyy"),
    category: data.category,
    websiteUrl: data.websiteUrl,
    githubUrl: data.githubUrl,
    videoEmbedUrl: data.videoEmbedUrl,
    videoEmbedAlt: data.videoEmbedAlt,
    screenshots: data.screenshots,
    techStacks: data.techStacks,
    featured: data.featured,
    showOnPortfolio: data.showOnPortfolio,
    showOnCv: data.showOnCv,
    comingSoon: data.comingSoon,
    weight: data.weight,
    slug: page.slugs.join("/"),
  };
}

export function getProjects(): ProjectType[] {
  return projectsSource
    .getPages()
    .filter(
      (page) => (page.data as ProjectFrontmatter).showOnPortfolio === true,
    )
    .map((page, index) => getProject(page, index))
    .sort((a, b) => {
      const weightA = a.weight ?? 0;
      const weightB = b.weight ?? 0;

      if (weightA !== weightB) {
        return weightB - weightA;
      }

      const dateA = parseDate(a.toDate ?? a.fromDate);
      const dateB = parseDate(b.toDate ?? b.fromDate);
      return dateB - dateA;
    });
}

export function getProjectBySlug(slug: string): ProjectType | undefined {
  const page = projectsSource.getPage([slug]);
  if (!page) return undefined;

  const data = page.data as unknown as ProjectFrontmatter;
  if (!data.showOnPortfolio) return undefined;

  return {
    id: -1,
    title: data.title,
    description: data.description,
    imageUrl: data.imageUrl ?? "",
    imageAlt: data.imageAlt ?? "",
    fromDate: formatDate(data.fromDate, "MM/yyyy"),
    toDate:
      data.toDate === "Present"
        ? "Present"
        : formatDate(data.toDate, "MM/yyyy"),
    category: data.category,
    websiteUrl: data.websiteUrl,
    githubUrl: data.githubUrl,
    videoEmbedUrl: data.videoEmbedUrl,
    videoEmbedAlt: data.videoEmbedAlt,
    screenshots: data.screenshots,
    techStacks: data.techStacks,
    featured: data.featured,
    showOnPortfolio: data.showOnPortfolio,
    showOnCv: data.showOnCv,
    comingSoon: data.comingSoon,
    weight: data.weight,
    slug,
  };
}
