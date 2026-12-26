"use client";

import ProjectCardItem from "@/features/projects/components/ProjectCardItem";
import { useProjectSpotlight } from "@/features/projects/hooks/useProjectSpotlight";
import { usePaging } from "@/components/common/Paging";
import type { ProjectType } from "@/features/projects/types/ProjectType";

const PAGE_SIZE = 6;

interface PaginatedProjectGridProps {
  projects: ProjectType[];
}

export default function PaginatedProjectGrid({
  projects,
}: PaginatedProjectGridProps) {
  const { startIndex, endIndex } = usePaging("page", PAGE_SIZE);
  const paginatedProjects = projects.slice(startIndex, endIndex);
  const spotlightProps = useProjectSpotlight();

  return (
    <>
      <div
        className="project-spotlight grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
        {...spotlightProps}
      >
        {paginatedProjects.map((project, index) => (
          <ProjectCardItem
            key={project.id}
            item={project}
            index={index}
            // The first card sits above the fold — make its thumbnail the
            // LCP candidate instead of letting it lazily load.
            priority={index === 0}
          />
        ))}
      </div>
    </>
  );
}
