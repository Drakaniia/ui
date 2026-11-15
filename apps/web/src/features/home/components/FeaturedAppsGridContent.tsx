"use client";

import { slugify } from "@/lib/utils";
import ProjectCardItem from "@/features/projects/components/ProjectCardItem";
import type { ProjectType } from "@/features/projects/types/ProjectType";

export default function FeaturedAppsGridContent({
  apps,
}: {
  apps: ProjectType[];
}) {
  return (
    <div className="xl mx-auto grid max-w-5xl grid-cols-1 gap-x-8 gap-y-8 lg:mx-0 lg:max-w-none lg:grid-cols-3">
      {apps.map((app, index) => (
        <ProjectCardItem
          key={slugify(app.title ?? "")}
          item={app}
          index={index}
          priority={index === 0}
          sizes="(max-width: 1024px) 100vw, (max-width: 1280px) 33vw, 400px"
        />
      ))}
    </div>
  );
}
