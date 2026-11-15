export interface TechStackItem {
  key: string;
  title: string;
  href: string;
  /** simpleicons.org slug for the icon CDN */
  iconSlug: string;
  categories: string[];
}

export const TECH_STACK: TechStackItem[] = [
  // ── Language ──────────────────────────────────────────────────────
  {
    key: "typescript",
    title: "TypeScript",
    href: "https://www.typescriptlang.org/",
    iconSlug: "typescript",
    categories: ["Language"],
  },
  {
    key: "python",
    title: "Python",
    href: "https://www.python.org/",
    iconSlug: "python",
    categories: ["Language"],
  },
  {
    key: "go",
    title: "Go",
    href: "https://go.dev/",
    iconSlug: "go",
    categories: ["Language"],
  },
  {
    key: "swift",
    title: "Swift",
    href: "https://www.swift.org/",
    iconSlug: "swift",
    categories: ["Language"],
  },
  {
    key: "csharp",
    title: "C#",
    href: "https://learn.microsoft.com/en-us/dotnet/csharp/",
    iconSlug: "csharp",
    categories: ["Language"],
  },
  {
    key: "cpp",
    title: "C++",
    href: "https://isocpp.org/",
    iconSlug: "cplusplus",
    categories: ["Language"],
  },
  {
    key: "rust",
    title: "Rust",
    href: "https://www.rust-lang.org/",
    iconSlug: "rust",
    categories: ["Language"],
  },

  // ── Frontend ──────────────────────────────────────────────────────
  {
    key: "react",
    title: "React",
    href: "https://react.dev/",
    iconSlug: "react",
    categories: ["Frontend"],
  },
  {
    key: "nextjs",
    title: "Next.js",
    href: "https://nextjs.org/",
    iconSlug: "nextdotjs",
    categories: ["Frontend"],
  },
  {
    key: "svelte",
    title: "Svelte",
    href: "https://svelte.dev/",
    iconSlug: "svelte",
    categories: ["Frontend"],
  },
  {
    key: "vue",
    title: "Vue",
    href: "https://vuejs.org/",
    iconSlug: "vuedotjs",
    categories: ["Frontend"],
  },
  {
    key: "tailwindcss",
    title: "Tailwind CSS",
    href: "https://tailwindcss.com/",
    iconSlug: "tailwindcss",
    categories: ["Frontend"],
  },
  {
    key: "shadcn-ui",
    title: "shadcn/ui",
    href: "https://ui.shadcn.com/",
    iconSlug: "shadcnui",
    categories: ["Frontend"],
  },
  {
    key: "expo",
    title: "Expo",
    href: "https://expo.dev/",
    iconSlug: "expo",
    categories: ["Frontend"],
  },
  {
    key: "motion",
    title: "Motion",
    href: "https://motion.dev/",
    iconSlug: "framer",
    categories: ["Frontend"],
  },

  // ── AI & ML ───────────────────────────────────────────────────────
  {
    key: "openai",
    title: "OpenAI",
    href: "https://openai.com/",
    iconSlug: "openai",
    categories: ["AI & ML"],
  },
  {
    key: "gemini-ai",
    title: "Gemini",
    href: "https://gemini.google.com/",
    iconSlug: "googlegemini",
    categories: ["AI & ML"],
  },
  {
    key: "claude-ai",
    title: "Claude",
    href: "https://claude.ai/",
    iconSlug: "claude",
    categories: ["AI & ML"],
  },
  {
    key: "hugging-face",
    title: "Hugging Face",
    href: "https://huggingface.co/",
    iconSlug: "huggingface",
    categories: ["AI & ML"],
  },
  {
    key: "langchain",
    title: "LangChain",
    href: "https://www.langchain.com/",
    iconSlug: "langchain",
    categories: ["AI & ML"],
  },
  {
    key: "langgraph",
    title: "LangGraph",
    href: "https://www.langchain.com/langgraph",
    iconSlug: "langgraph",
    categories: ["AI & ML"],
  },
  {
    key: "pinecone",
    title: "Pinecone",
    href: "https://www.pinecone.io/",
    iconSlug: "pinecone",
    categories: ["AI & ML"],
  },
  {
    key: "neo4j",
    title: "Neo4j",
    href: "https://neo4j.com/",
    iconSlug: "neo4j",
    categories: ["AI & ML"],
  },
  {
    key: "azure-document-intelligence",
    title: "Azure Document Intelligence",
    href: "https://azure.microsoft.com/en-us/products/ai-services/ai-document-intelligence",
    iconSlug: "microsoftazure",
    categories: ["AI & ML"],
  },

  // ── Cloud & DevOps ────────────────────────────────────────────────
  {
    key: "aws",
    title: "AWS",
    href: "https://aws.amazon.com/",
    iconSlug: "amazonwebservices",
    categories: ["Cloud & DevOps"],
  },
  {
    key: "google-cloud",
    title: "Google Cloud",
    href: "https://cloud.google.com/",
    iconSlug: "googlecloud",
    categories: ["Cloud & DevOps"],
  },
  {
    key: "microsoft-azure",
    title: "Microsoft Azure",
    href: "https://azure.microsoft.com/",
    iconSlug: "microsoftazure",
    categories: ["Cloud & DevOps"],
  },
  {
    key: "firebase",
    title: "Firebase",
    href: "https://firebase.google.com/",
    iconSlug: "firebase",
    categories: ["Cloud & DevOps"],
  },
  {
    key: "vercel",
    title: "Vercel",
    href: "https://vercel.com/",
    iconSlug: "vercel",
    categories: ["Cloud & DevOps"],
  },
  {
    key: "netlify",
    title: "Netlify",
    href: "https://www.netlify.com/",
    iconSlug: "netlify",
    categories: ["Cloud & DevOps"],
  },
  {
    key: "github-actions",
    title: "GitHub Actions",
    href: "https://github.com/features/actions",
    iconSlug: "githubactions",
    categories: ["Cloud & DevOps"],
  },
  {
    key: "circleci",
    title: "CircleCI",
    href: "https://circleci.com/",
    iconSlug: "circleci",
    categories: ["Cloud & DevOps"],
  },
  {
    key: "serverless",
    title: "Serverless Framework",
    href: "https://www.serverless.com/",
    iconSlug: "serverless",
    categories: ["Cloud & DevOps"],
  },
  {
    key: "digitalocean",
    title: "DigitalOcean",
    href: "https://www.digitalocean.com/",
    iconSlug: "digitalocean",
    categories: ["Cloud & DevOps"],
  },
  {
    key: "render",
    title: "Render",
    href: "https://render.com/",
    iconSlug: "render",
    categories: ["Cloud & DevOps"],
  },
  {
    key: "appwrite",
    title: "appwrite",
    href: "https://appwrite.io/",
    iconSlug: "appwrite",
    categories: ["Cloud & DevOps"],
  },

  // ── Backend & Database ────────────────────────────────────────────
  {
    key: "nodejs",
    title: "Node.js",
    href: "https://nodejs.org/",
    iconSlug: "nodedotjs",
    categories: ["Backend & Database"],
  },
  {
    key: "bun",
    title: "Bun",
    href: "https://bun.sh/",
    iconSlug: "bun",
    categories: ["Backend & Database"],
  },
  {
    key: "postgresql",
    title: "PostgreSQL",
    href: "https://www.postgresql.org/",
    iconSlug: "postgresql",
    categories: ["Backend & Database"],
  },
  {
    key: "mongodb",
    title: "MongoDB",
    href: "https://www.mongodb.com/",
    iconSlug: "mongodb",
    categories: ["Backend & Database"],
  },
  {
    key: "redis",
    title: "Redis",
    href: "https://redis.io/",
    iconSlug: "redis",
    categories: ["Backend & Database"],
  },
  {
    key: "sqlite",
    title: "SQLite",
    href: "https://www.sqlite.org/",
    iconSlug: "sqlite",
    categories: ["Backend & Database"],
  },
  {
    key: "nginx",
    title: "nginx",
    href: "https://nginx.org/",
    iconSlug: "nginx",
    categories: ["Backend & Database"],
  },

  // ── Workflow & AI ─────────────────────────────────────────────────
  {
    key: "cursor",
    title: "Cursor",
    href: "https://cursor.com/",
    iconSlug: "cursor",
    categories: ["Workflow & AI"],
  },
  {
    key: "claude",
    title: "Claude",
    href: "https://claude.ai/",
    iconSlug: "claude",
    categories: ["Workflow & AI"],
  },
  {
    key: "gemini",
    title: "Gemini",
    href: "https://gemini.google.com/",
    iconSlug: "googlegemini",
    categories: ["Workflow & AI"],
  },
  {
    key: "chatgpt",
    title: "ChatGPT",
    href: "https://chatgpt.com/",
    iconSlug: "openai",
    categories: ["Workflow & AI"],
  },
  {
    key: "git",
    title: "Git",
    href: "https://git-scm.com/",
    iconSlug: "git",
    categories: ["Workflow & AI"],
  },
  {
    key: "github",
    title: "GitHub",
    href: "https://github.com/",
    iconSlug: "github",
    categories: ["Workflow & AI"],
  },
  {
    key: "docker",
    title: "Docker",
    href: "https://www.docker.com/",
    iconSlug: "docker",
    categories: ["Workflow & AI"],
  },
  {
    key: "vercel",
    title: "Vercel",
    href: "https://vercel.com/",
    iconSlug: "vercel",
    categories: ["Workflow & AI"],
  },

  // ── Analytics ─────────────────────────────────────────────────────
  {
    key: "openpanel",
    title: "OpenPanel",
    href: "https://openpanel.dev/",
    iconSlug: "openpanel",
    categories: ["Analytics"],
  },
  {
    key: "posthog",
    title: "PostHog",
    href: "https://posthog.com/",
    iconSlug: "posthog",
    categories: ["Analytics"],
  },
  {
    key: "vercel-analytics",
    title: "Vercel Analytics",
    href: "https://vercel.com/analytics",
    iconSlug: "vercel",
    categories: ["Analytics"],
  },

  // ── Design ────────────────────────────────────────────────────────
  {
    key: "figma",
    title: "Figma",
    href: "https://www.figma.com/",
    iconSlug: "figma",
    categories: ["Design"],
  },
  {
    key: "photoshop",
    title: "Photoshop",
    href: "https://www.adobe.com/products/photoshop.html",
    iconSlug: "adobephotoshop",
    categories: ["Design"],
  },
];

/**
 * Groups tech stack items by their category, preserving insertion order.
 */
export function groupByCategory(
  items: TechStackItem[],
): Record<string, TechStackItem[]> {
  return items.reduce<Record<string, TechStackItem[]>>((acc, item) => {
    for (const category of item.categories) {
      (acc[category] ??= []).push(item);
    }
    return acc;
  }, {});
}
