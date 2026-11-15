"use client";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useQueryClient } from "@tanstack/react-query";
import { ThumbsDown, ThumbsUp } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { CommentRequestError } from "./comment-errors";

type VoteState = {
  readonly dislikes: number;
  readonly likes: number;
  readonly userLike: boolean | null;
};

type CommentVoteControlsProps = {
  readonly commentId: string;
  readonly initialDislikes: number;
  readonly initialLikes: number;
  readonly initialUserLike: boolean | null;
  readonly isAuthenticated: boolean;
  readonly slug: string;
};

export function CommentVoteControls({
  commentId,
  initialDislikes,
  initialLikes,
  initialUserLike,
  isAuthenticated,
  slug,
}: CommentVoteControlsProps) {
  const queryClient = useQueryClient();
  const [voteState, setVoteState] = useState<VoteState>({
    dislikes: initialDislikes,
    likes: initialLikes,
    userLike: initialUserLike,
  });

  async function handleVote(isLike: boolean): Promise<void> {
    if (!isAuthenticated) {
      toast.error("Please sign in to vote");
      return;
    }

    const previousState = voteState;
    setVoteState(getNextVoteState(voteState, isLike));

    try {
      const response = await fetch(`/api/comments/${commentId}/like`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isLike }),
      });

      if (!response.ok) {
        throw new CommentRequestError("Failed to submit vote");
      }

      void queryClient.invalidateQueries({ queryKey: ["comments", slug] });
    } catch (error) {
      setVoteState(previousState);

      if (error instanceof CommentRequestError) {
        toast.error(error.message);
        return;
      }

      toast.error("Failed to submit vote");
    }
  }

  return (
    <>
      <div className="flex items-center gap-1">
        <Button
          variant="ghost"
          size="sm"
          className={cn(
            "h-6 w-6 p-0 hover:bg-transparent",
            voteState.userLike === true
              ? "text-primary"
              : "text-muted-foreground",
          )}
          aria-label={
            voteState.userLike === true ? "Remove like" : "Like comment"
          }
          aria-pressed={voteState.userLike === true}
          onClick={() => void handleVote(true)}
        >
          <ThumbsUp
            aria-hidden="true"
            className={cn(
              "h-4 w-4",
              voteState.userLike === true && "fill-current",
            )}
          />
        </Button>
        <span className="text-xs text-muted-foreground">{voteState.likes}</span>
      </div>

      <div className="flex items-center gap-1">
        <Button
          variant="ghost"
          size="sm"
          className={cn(
            "h-6 w-6 p-0 hover:bg-transparent",
            voteState.userLike === false
              ? "text-destructive"
              : "text-muted-foreground",
          )}
          aria-label={
            voteState.userLike === false ? "Remove dislike" : "Dislike comment"
          }
          aria-pressed={voteState.userLike === false}
          onClick={() => void handleVote(false)}
        >
          <ThumbsDown
            aria-hidden="true"
            className={cn(
              "h-4 w-4",
              voteState.userLike === false && "fill-current",
            )}
          />
        </Button>
        <span className="text-xs text-muted-foreground">
          {voteState.dislikes}
        </span>
      </div>
    </>
  );
}

function getNextVoteState(current: VoteState, isLike: boolean): VoteState {
  if (current.userLike === isLike) {
    return {
      dislikes: current.dislikes + (isLike ? 0 : -1),
      likes: current.likes + (isLike ? -1 : 0),
      userLike: null,
    };
  }

  if (current.userLike === null) {
    return {
      dislikes: current.dislikes + (isLike ? 0 : 1),
      likes: current.likes + (isLike ? 1 : 0),
      userLike: isLike,
    };
  }

  return {
    dislikes: current.dislikes + (isLike ? -1 : 1),
    likes: current.likes + (isLike ? 1 : -1),
    userLike: isLike,
  };
}
