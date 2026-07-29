import type {
  BlogComment,
  CommentNode,
  MutableBlogComment,
} from "./comment-schema";

export function buildCommentTree(
  comments: readonly CommentNode[],
): BlogComment[] {
  const byId = new Map<string, MutableBlogComment>();
  const roots: MutableBlogComment[] = [];

  for (const comment of comments) {
    byId.set(comment.id, { ...comment, children: [] });
  }

  for (const original of comments) {
    const comment = byId.get(original.id);
    if (!comment) continue;

    const parent =
      original.parentId === null || original.parentId === undefined
        ? undefined
        : byId.get(original.parentId);

    if (parent) {
      parent.children.push(comment);
      continue;
    }

    roots.push(comment);
  }

  return roots;
}
