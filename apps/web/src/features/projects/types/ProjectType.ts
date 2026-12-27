type ProjectType = {
  id: number;
  title: string;
  description: string;
  category?: string;
  fromDate: string;
  toDate: string;
  imageUrl: string;
  imageAlt?: string;
  featured?: boolean;
  showOnPortfolio?: boolean;
  showOnCv?: boolean;
  websiteUrl?: string;
  githubUrl?: string;
  videoEmbedUrl?: string;
  videoEmbedAlt?: string;
  screenshots?: string[];
  techStacks?: string[];
  weight?: number; // 1-10
  comingSoon?: boolean;
  slug: string;
};

export type { ProjectType };
