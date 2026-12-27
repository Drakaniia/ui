import { z } from "zod";

// --- Zod Schemas ---
export const baseProjectSchema = z.object({
  title: z.string(),
  description: z.string(),
  category: z.string(),
  fromDate: z.union([z.string(), z.number()]),
  toDate: z.union([z.string(), z.number()]),
  imageUrl: z.string().optional(),
  imageAlt: z.string().optional(),
  featured: z.boolean().default(false),
  showOnPortfolio: z.boolean().default(true),
  showOnCv: z.boolean().optional(),
  websiteUrl: z.string().optional(),
  githubUrl: z.string().optional(),
  videoEmbedUrl: z.string().optional(),
  videoEmbedAlt: z.string().optional(),
  screenshots: z.array(z.string()).optional(),
  comingSoon: z.boolean().default(false),
  techStacks: z.array(z.string()).default([]),
  weight: z.number().default(0),
});

export const blogPostSchema = z.object({
  title: z.string(),
  description: z.string(),
  image: z.string().optional(),
  thumbnail: z.string().optional(),
  imageAlt: z.string().optional(),
  author: z.string(),
  authorAvatar: z.string(),
  authorAvatarAlt: z.string(),
  created: z.string(),
  lastUpdated: z.string().optional(),
  category: z.string(),
  tags: z.array(z.string()).default([]),
  seo: z.array(z.string()).default([]),
});

export const privacySchema = z.object({
  title: z.string(),
  description: z.string(),
});

export const changelogSchema = z.object({
  title: z.string(),
  description: z.string(),
  created: z.string(),
});
