import { z } from "zod";

export const commentUserSchema = z.object({
  id: z.string(),
  image: z.string().nullable().optional(),
  name: z.string(),
});

export const commentNodeSchema = z.object({
  content: z.string(),
  createdAt: z.string(),
  dislikes: z.number(),
  id: z.string(),
  likes: z.number(),
  parentId: z.string().nullable().optional(),
  updatedAt: z.string(),
  user: commentUserSchema,
  userLike: z.boolean().nullable(),
});

export const commentListSchema = z.array(commentNodeSchema);

export const commentErrorResponseSchema = z.object({
  error: z.string().optional(),
});

export type CommentNode = z.infer<typeof commentNodeSchema>;

export type BlogComment = CommentNode & {
  readonly children?: readonly BlogComment[];
};

export type MutableBlogComment = CommentNode & {
  children: MutableBlogComment[];
};

export type SessionLike = {
  readonly user?: {
    readonly id?: string;
    readonly role?: string;
  };
} | null;
