import { format } from "date-fns";
import { remark } from "remark";
import remarkGfm from "remark-gfm";
import remarkMdx from "remark-mdx";

import type { BlogPostType } from "@/features/blog/types/BlogPostType";

const processor = remark().use(remarkMdx).use(remarkGfm);

const formatDisplayDate = (date: string) =>
  format(new Date(date), "MMMM d, yyyy");

export async function getLLMText(post: BlogPostType) {
  // Strip frontmatter
  const contentWithoutFrontmatter = post.content.replace(
    /^---[\s\S]+?---\s*/,
    "",
  );

  const processed = await processor.process({
    value: contentWithoutFrontmatter,
  });

  return `# ${post.title}

${post.description}

${processed.value}

Last updated on ${formatDisplayDate(post.lastUpdated || post.created)}`;
}
