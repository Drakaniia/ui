"use client";

import dynamic from "next/dynamic";

import { LazyRender } from "@/components/common/LazyRender";
import { GridSkeleton } from "@/components/common/GridSkeleton";
import type { ProjectType } from "@/features/projects/types/ProjectType";

const FeaturedAppsGrid = dynamic(() => import("./FeaturedAppsGridContent"), {
  ssr: false,
  loading: () => <GridSkeleton />,
});

export default function FeaturedAppsLazy({ apps }: { apps: ProjectType[] }) {
  return (
    <LazyRender placeholder={<GridSkeleton />}>
      <FeaturedAppsGrid apps={apps} />
    </LazyRender>
  );
}
