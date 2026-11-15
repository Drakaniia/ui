"use client";

import dynamic from "next/dynamic";

import { LazyRender } from "@/components/common/LazyRender";
import { GridSkeleton } from "@/components/common/GridSkeleton";
import type { BlogPostType } from "@/features/blog/types/BlogPostType";

const BlogCardsGrid = dynamic(() => import("./BlogCardsGridContent"), {
  ssr: false,
  loading: () => <GridSkeleton />,
});

export default function LatestBlogPostsLazy({
  posts,
}: {
  posts: Omit<BlogPostType, "body">[];
}) {
  return (
    <LazyRender placeholder={<GridSkeleton />}>
      <BlogCardsGrid posts={posts} />
    </LazyRender>
  );
}
