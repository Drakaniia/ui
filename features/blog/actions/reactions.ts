"use server";

type ReactionType = "like" | "love" | "haha" | "wow" | "sad" | "angry";

export type ReactionCounts = Record<ReactionType, number>;

const zeroReactionCounts: ReactionCounts = {
  like: 0,
  love: 0,
  haha: 0,
  wow: 0,
  sad: 0,
  angry: 0,
};

export async function getReactions(_slug: string) {
  void _slug;

  return {
    counts: { ...zeroReactionCounts },
    userReaction: null,
  };
}

export async function toggleReaction(_slug: string, _reaction: ReactionType) {
  void _reaction;

  return getReactions(_slug);
}
