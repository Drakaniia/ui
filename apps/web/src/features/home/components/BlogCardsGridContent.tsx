"use client";

import { slugify } from "@/lib/utils";
import BlogCardItem from "@/features/blog/components/BlogCardItem";
import { useProjectSpotlight } from "@/features/projects/hooks/useProjectSpotlight";
import type { BlogPostType } from "@/features/blog/types/BlogPostType";

export default function BlogCardsGridContent({
  posts,
}: {
  posts: Omit<BlogPostType, "body">[];
}) {
  const spotlightProps = useProjectSpotlight();

  return (
    <div
      className="project-spotlight grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
      {...spotlightProps}
    >
      {posts.map((post, index) => (
        <BlogCardItem
          key={slugify(post.title ?? "")}
          item={post}
          index={index}
          sizes="(min-width: 1024px) 304px, (min-width: 640px) 50vw, 100vw"
        />
      ))}
    </div>
  );
}
