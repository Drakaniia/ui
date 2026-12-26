"use client";

import { slugify } from "@/lib/utils";
import ProjectCardItem from "@/features/projects/components/ProjectCardItem";
import { useProjectSpotlight } from "@/features/projects/hooks/useProjectSpotlight";
import type { ProjectType } from "@/features/projects/types/ProjectType";

export default function FeaturedAppsGridContent({
  apps,
}: {
  apps: ProjectType[];
}) {
  const spotlightProps = useProjectSpotlight();

  return (
    <div
      className="project-spotlight grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
      {...spotlightProps}
    >
      {apps.map((app, index) => (
        <ProjectCardItem
          key={slugify(app.title ?? "")}
          item={app}
          index={index}
          priority={index === 0}
          sizes="(min-width: 1024px) 304px, (min-width: 640px) 50vw, 100vw"
        />
      ))}
    </div>
  );
}
