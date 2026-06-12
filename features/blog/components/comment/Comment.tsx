"use client";

import { Loader2 } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { useSession } from "@/lib/auth-client";
import { cn } from "@/lib/utils";
import { CommentRequestError } from "./comment-errors";
import { CommentItem } from "./CommentItem";
import { commentListSchema } from "./comment-schema";
import { buildCommentTree } from "./comment-tree";

type CommentProps = {
  readonly slug: string;
};

export function Comment({ slug }: CommentProps) {
  const { data: comments = [], isLoading } = useQuery({
    queryKey: ["comments", slug],
    queryFn: async () => {
      const response = await fetch(
        `/api/comments?slug=${encodeURIComponent(slug)}`,
      );

      if (!response.ok) {
        throw new CommentRequestError("Failed to fetch comments");
      }

      const payload: unknown = await response.json();
      return buildCommentTree(commentListSchema.parse(payload));
    },
  });
  const { data: session } = useSession();

  if (isLoading) {
    return (
      <div className="flex justify-center p-8">
        <Loader2 className="animate-spin h-6 w-6 text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl">
      <div className="w-full mx-auto items-center justify-center flex">
        <div className="max-w-2xl w-full border-0 md:border-x border-black/10 dark:border-white/10 border-dashed">
          {comments.map((comment, index) => (
            <CommentItem
              key={comment.id}
              comment={comment}
              slug={slug}
              session={session}
              className={cn(
                "px-6 py-4",
                index !== comments.length - 1 &&
                  "border-b border-black/10 dark:border-white/10 border-dashed",
              )}
            />
          ))}
          {comments.length === 0 && (
            <p className="text-muted-foreground text-center py-8">
              No comments yet. Be the first to share your thoughts!
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
