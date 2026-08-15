"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useQueryClient } from "@tanstack/react-query";
import { formatDistanceToNow } from "date-fns";
import { MessageSquare, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { CommentRequestError } from "./comment-errors";
import {
  commentErrorResponseSchema,
  type BlogComment,
  type SessionLike,
} from "./comment-schema";
import { CommentVoteControls } from "./CommentVoteControls";
import { ReplyForm } from "./ReplyForm";

type CommentItemProps = {
  readonly className?: string;
  readonly comment: BlogComment;
  readonly session: SessionLike;
  readonly slug: string;
};

export function CommentItem({
  className,
  comment,
  session,
  slug,
}: CommentItemProps) {
  const [isReplying, setIsReplying] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const queryClient = useQueryClient();
  const isOwner = session?.user?.id === comment.user.id;
  const isAdmin = session?.user?.role === "ADMIN";
  const canDelete = isOwner || isAdmin;

  async function handleDelete(): Promise<void> {
    if (!confirm("Are you sure you want to delete this comment?")) return;

    try {
      setIsDeleting(true);
      const response = await fetch(`/api/comments/${comment.id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new CommentRequestError(await getDeleteErrorMessage(response));
      }

      toast.success("Comment deleted");
      void queryClient.invalidateQueries({ queryKey: ["comments", slug] });
    } catch (error) {
      if (error instanceof CommentRequestError) {
        toast.error(error.message);
        return;
      }

      toast.error("Failed to delete comment");
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <div className={cn("flex gap-4", className)}>
      <Avatar className="h-10 w-10 border">
        <AvatarImage
          src={comment.user.image ?? undefined}
          alt={comment.user.name}
        />
        <AvatarFallback>
          {comment.user.name.charAt(0).toUpperCase()}
        </AvatarFallback>
      </Avatar>

      <div className="flex-1 space-y-2">
        <div className="flex items-center justify-between group">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-sm">{comment.user.name}</span>
            <span className="text-xs text-muted-foreground">
              {formatDistanceToNow(new Date(comment.createdAt), {
                addSuffix: true,
              })}
            </span>
          </div>
          {canDelete && (
            <Button
              variant="ghost"
              size="sm"
              className="h-auto p-1 text-destructive opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-ring"
              aria-label={`Delete comment by ${comment.user.name}`}
              onClick={() => void handleDelete()}
              disabled={isDeleting}
            >
              <Trash2 aria-hidden="true" className="h-4 w-4" />
            </Button>
          )}
        </div>

        <div className="text-sm leading-relaxed whitespace-pre-wrap dark:text-gray-300 text-gray-700 text-left">
          {comment.content}
        </div>

        <div className="flex items-center gap-4 pt-1">
          <CommentVoteControls
            key={[
              comment.id,
              comment.likes,
              comment.dislikes,
              comment.userLike,
            ].join(":")}
            commentId={comment.id}
            initialLikes={comment.likes}
            initialDislikes={comment.dislikes}
            initialUserLike={comment.userLike}
            isAuthenticated={session !== null}
            slug={slug}
          />

          <Button
            variant="ghost"
            size="sm"
            className="h-auto p-0 text-muted-foreground hover:text-foreground"
            onClick={() => setIsReplying((isOpen) => !isOpen)}
          >
            <MessageSquare className="mr-1.5 h-3.5 w-3.5" />
            Reply
          </Button>
        </div>

        {isReplying && (
          <div className="pt-4 pl-4 border-l-2 border-muted">
            <ReplyForm
              slug={slug}
              parentId={comment.id}
              onSuccess={() => setIsReplying(false)}
              onCancel={() => setIsReplying(false)}
            />
          </div>
        )}

        {comment.children && comment.children.length > 0 && (
          <div className="pt-4 space-y-6">
            {comment.children.map((child) => (
              <CommentItem
                key={child.id}
                comment={child}
                slug={slug}
                session={session}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

async function getDeleteErrorMessage(response: Response): Promise<string> {
  const payload = await readErrorPayload(response);
  const parsed = commentErrorResponseSchema.safeParse(payload);
  if (!parsed.success) return "Failed to delete";

  return parsed.data.error ?? "Failed to delete";
}

async function readErrorPayload(response: Response): Promise<unknown> {
  try {
    return await response.json();
  } catch (error) {
    if (error instanceof SyntaxError) return null;
    throw error;
  }
}
