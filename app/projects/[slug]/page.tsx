import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowUpRight, GlobeIcon, GithubIcon } from "lucide-react";
import Link from "next/link";

import Divider from "@/components/layout/Divider";
import ImageWithLoader from "@/components/common/ImageWithLoader";
import Contact from "@/components/layout/main/Contact";
import BackButton from "@/features/blog/components/buttons/BackButton";
import { Button } from "@/components/ui/button";
import {
  CalendarIcon,
  TechStackIcon,
  FolderIcon,
} from "@/components/common/Icons";
import { SITE_INFO } from "@/lib/config";
import { getBaseUrl } from "@/lib/utils";
import {
  getProjectBySlug,
  getProjects,
} from "@/features/projects/data/projectSource";
import { getTechIcon } from "@/features/projects/icons";
import ProjectReadme from "@/features/projects/components/ProjectReadme";
import type { ProjectType } from "@/features/projects/types/ProjectType";
import { cn } from "@/lib/utils";

interface ProjectPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const projects = getProjects();
  return projects.map((project) => ({
    slug: project.slug,
  }));
}

export async function generateMetadata({
  params,
}: ProjectPageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  if (!project) return notFound();

  const description = project.description
    ? project.description.length > 155
      ? `${project.description.slice(0, 155)}...`
      : project.description
    : `Project: ${project.title} by Alistair Ybañez.`;

  return {
    title: project.title,
    description,
    alternates: {
      canonical: getBaseUrl(`/projects/${slug}`),
    },
    robots: {
      index: true,
      follow: true,
    },
    openGraph: {
      title: project.title,
      description,
      images: project.imageUrl
        ? [
            {
              url: project.imageUrl,
              width: 1200,
              height: 630,
              alt: project.title,
              type: "image/png",
            },
          ]
        : undefined,
      type: "article",
      url: getBaseUrl(`/projects/${slug}`),
    },
    twitter: {
      card: "summary_large_image",
      title: project.title,
      description,
      images: project.imageUrl ? [project.imageUrl] : undefined,
    },
  };
}

function ProjectMetaBar({ project }: { project: ProjectType }) {
  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col sm:flex-row">
      <div className="inline-flex items-center gap-2 border-x border-dashed border-black/10 px-6 py-2 dark:border-white/10">
        <FolderIcon className="size-4 text-muted-foreground" aria-hidden="true" />
        <span className="text-sm text-muted-foreground">
          {project.category ?? "General"}
        </span>
      </div>
      <div className="inline-flex items-center gap-2 border-r border-dashed border-black/10 px-6 py-2 dark:border-white/10">
        <CalendarIcon className="size-4 text-muted-foreground" aria-hidden="true" />
        <span className="text-sm text-muted-foreground">
          {project.toDate
            ? `${project.fromDate} - ${project.toDate}`
            : project.fromDate}
        </span>
      </div>
      {project.techStacks && project.techStacks.length > 0 && (
        <div className="inline-flex items-center gap-2 border-r border-dashed border-black/10 px-6 py-2 dark:border-white/10">
          <TechStackIcon className="size-4 text-muted-foreground" aria-hidden="true" />
          <span className="text-sm text-muted-foreground">
            {project.techStacks.slice(0, 3).join(", ")}
            {project.techStacks.length > 3 && " +"}
          </span>
        </div>
      )}
    </div>
  );
}

function ProjectNavigation({
  previous,
  next,
}: {
  previous?: ProjectType;
  next?: ProjectType;
}) {
  return (
    <div className="flex items-center justify-between p-2 pl-4">
      <BackButton />

      <div className="flex items-center gap-2">
        {previous && (
          <Link href={`/projects/${previous.slug}`}>
            <Button
              variant="secondary"
              size="icon"
              className="h-7 w-7 rounded-xl border border-dashed border-black/10 dark:border-white/10"
            >
              <span className="sr-only">Previous: {previous.title}</span>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="size-4"
              >
                <path d="M15 18l-6-6 6-6" />
              </svg>
            </Button>
          </Link>
        )}
        {next && (
          <Link href={`/projects/${next.slug}`}>
            <Button
              variant="secondary"
              size="icon"
              className="h-7 w-7 rounded-xl border border-dashed border-black/10 dark:border-white/10"
            >
              <span className="sr-only">Next: {next.title}</span>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="size-4"
              >
                <path d="M9 18l6-6-6-6" />
              </svg>
            </Button>
          </Link>
        )}
      </div>
    </div>
  );
}

function ProjectTitle({ title }: { title: string }) {
  return (
    <div className="relative flex w-full px-4 py-4 text-muted-foreground/10 md:px-6 xl:px-12">
      <svg
        aria-hidden="true"
        className="absolute inset-0 z-0 h-full mask-[linear-gradient(to_right,black,transparent_40%,transparent_60%,black)]"
        width="100%"
        height="100%"
      >
        <defs>
          <linearGradient
            id="project-title-fade"
            x1="0"
            y1="0"
            x2="0"
            y2="2"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0" stopColor="black" />
            <stop offset="1" stopColor="white" />
          </linearGradient>
          <mask id="project-title-mask">
            <rect width="100%" height="100%" fill="url(#project-title-fade)" />
          </mask>
          <pattern
            id="grid-project-title"
            x="0"
            y="0"
            width="40"
            height="40"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M 40 0 L 0 0 0 40"
              stroke="currentColor"
              fill="transparent"
              strokeWidth="2"
            />
          </pattern>
        </defs>
        <rect
          fill="url(#grid-project-title)"
          width="100%"
          height="100%"
          mask="url(#project-title-mask)"
        />
      </svg>
      <h2 className="text-foreground relative mx-auto text-center text-2xl font-semibold tracking-tight md:text-3xl">
        {title}
      </h2>
    </div>
  );
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  const { slug } = await params;
  const projects = getProjects();
  const projectIndex = projects.findIndex((p) => p.slug === slug);
  const project = projects[projectIndex];

  if (!project) {
    return notFound();
  }

  const prevProject = projectIndex > 0 ? projects[projectIndex - 1] : undefined;
  const nextProject =
    projectIndex < projects.length - 1 ? projects[projectIndex + 1] : undefined;

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "CreativeWork",
            headline: project.title,
            description: project.description,
            image: project.imageUrl,
            url: `${SITE_INFO.url}/projects/${project.slug}`,
            author: {
              "@type": "Person",
              name: "Alistair Ybañez",
            },
            dateCreated: project.fromDate,
          }).replace(/</g, "\\u003c"),
        }}
      />
      <Divider short={true} />
      <main className="mx-auto w-full max-w-7xl flex flex-col">
        <ProjectNavigation
          previous={prevProject}
          next={nextProject}
        />
        <Divider short={true} />

        {/* Hero Image */}
        <div className="relative w-full max-w-5xl">
          <ImageWithLoader
            alt={project.imageAlt || project.title}
            src={project.imageUrl}
            width={1000}
            height={500}
            className="z-0 h-auto max-h-96 w-full object-cover"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 100vw, 1000px"
            priority
          />
        </div>

        <Divider short={true} />

        {/* Metadata Bar */}
        <ProjectMetaBar project={project} />

        <Divider plain={true} />

        {/* Title */}
        <ProjectTitle title={project.title} />

        <Divider plain={true} />

        {/* Description */}
        <div className="relative w-full max-w-3xl px-4 md:px-6 xl:px-12">
          <p className="text-md leading-7 text-muted-foreground">
            {project.description}
          </p>
        </div>

        <Divider plain={true} />

        {/* Action Buttons */}
        <div className="flex w-full max-w-3xl flex-wrap items-center gap-3 px-4 md:px-6 xl:px-12">
          {project.websiteUrl && (
            <Button
              variant="default"
              className="gap-2 rounded-xl border-dashed"
              asChild
            >
              <Link
                href={project.websiteUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                <GlobeIcon className="size-4" />
                Live Demo
                <ArrowUpRight className="size-3.5" />
              </Link>
            </Button>
          )}
          {project.githubUrl && (
            <Button
              variant="outline"
              className="gap-2 rounded-xl border-dashed"
              asChild
            >
              <Link
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                <GithubIcon className="size-4" />
                GitHub
              </Link>
            </Button>
          )}
        </div>

        {/* Full Tech Stack */}
        {project.techStacks && project.techStacks.length > 0 && (
          <>
            <Divider plain={true} />
            <div className="w-full max-w-3xl px-4 md:px-6 xl:px-12">
              <h3 className="mb-4 text-sm font-medium text-foreground">
                Tech Stack
              </h3>
              <div className="flex flex-wrap gap-2">
                {project.techStacks.map((tech) => {
                  const TechIcon = getTechIcon(tech);
                  return (
                    <span
                      key={tech}
                      className={cn(
                        "group inline-flex items-center gap-1.5 rounded-lg border border-dashed border-black/10 px-3 py-1.5 text-sm text-muted-foreground dark:border-white/10 transition-colors duration-200",
                        "hover:bg-accent/50 hover:text-foreground"
                      )}
                    >
                      <TechIcon size={16} className="size-4" />
                      {tech}
                    </span>
                  );
                })}
              </div>
            </div>
          </>
        )}

        {/* Video Embed */}
        {project.videoEmbedUrl && (
          <>
            <Divider plain={true} />
            <div className="relative w-full max-w-3xl px-4 md:px-6 xl:px-12">
              <h3 className="mb-4 text-sm font-medium text-foreground">
                Demo Video
              </h3>
              <div className="relative aspect-video overflow-hidden rounded-xl">
                <iframe
                  src={project.videoEmbedUrl}
                  title={project.videoEmbedAlt || `${project.title} demo video`}
                  className="absolute inset-0 h-full w-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            </div>
          </>
        )}

        {/* Repository README */}
        {project.githubUrl && <ProjectReadme githubUrl={project.githubUrl} />}
      </main>

      <Divider short={true} />
      <LastModifiedSection slug={slug} />
      <Divider short={true} />
      <Contact />
      <Divider short={true} borderBottom={false} />
    </>
  );
}

function LastModifiedSection({ slug: _slug }: { slug: string }) {
  const formatted = new Date().toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <div className="mx-auto flex w-full max-w-5xl items-center justify-center px-6 py-4">
      <p className="text-sm text-muted-foreground">
        Last updated: {formatted}
      </p>
    </div>
  );
}
