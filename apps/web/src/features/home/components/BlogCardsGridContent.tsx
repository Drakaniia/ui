"use client";

import { slugify } from "@/lib/utils";
import BlogCardItem from "@/features/blog/components/BlogCardItem";
import type { BlogPostType } from "@/features/blog/types/BlogPostType";

export default function BlogCardsGridContent({
  posts,
}: {
  posts: Omit<BlogPostType, "body">[];
}) {
  return (
    <div className="mx-auto grid max-w-5xl grid-cols-1 gap-x-8 gap-y-8 lg:mx-0 lg:max-w-none lg:grid-cols-3">
      {posts.map((post, index) => (
        <BlogCardItem
          key={slugify(post.title ?? "")}
          item={post}
          index={index}
          sizes="(max-width: 1024px) 100vw, (max-width: 1280px) 33vw, 400px"
        />
      ))}
    </div>
  );
}
