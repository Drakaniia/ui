import { getBlogPosts } from "@/features/blog/lib/blog.server";
import Section from "@/components/layout/main/Section";
import LatestBlogPostsLazy from "./LatestBlogPostsLazy";
import type { BlogPostType } from "@/features/blog/types/BlogPostType";

function withoutBody(post: BlogPostType): Omit<BlogPostType, "body"> {
  const clone = { ...post };
  delete (clone as { body?: unknown }).body;
  return clone;
}

export default function LatestBlogPostsSection() {
  const blogPosts = getBlogPosts();
  const latestPosts = blogPosts
    .sort(
      (a, b) =>
        new Date(b.created ?? "").getTime() -
        new Date(a.created ?? "").getTime(),
    )
    .slice(0, 3);

  return (
    <Section gridId="latest-blog-posts" id="blog">
      <LatestBlogPostsLazy posts={latestPosts.map(withoutBody)} />
    </Section>
  );
}
