import { getBlogPosts } from "@/features/blog/lib/blog.server";
import Section from "@/components/layout/main/Section";
import SeeAllLink from "@/components/common/SeeAllLink";
import LatestBlogPostsLazy from "./LatestBlogPostsLazy";
import type { BlogPostType } from "@/features/blog/types/BlogPostType";

const PREVIEW_LIMIT = 3;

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
    .slice(0, PREVIEW_LIMIT);

  return (
    <Section gridId="latest-blog-posts" id="blog">
      <LatestBlogPostsLazy posts={latestPosts.map(withoutBody)} />
      {blogPosts.length > 0 && (
        <SeeAllLink href="/blog" className="mt-6">
          See all posts
        </SeeAllLink>
      )}
    </Section>
  );
}
