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
    key: "javascript",
    title: "JavaScript",
    href: "https://developer.mozilla.org/en-US/docs/Web/JavaScript",
    iconSlug: "javascript",
    categories: ["Language"],
  },
  {
    key: "python",
    title: "Python",
    href: "https://www.python.org/",
    iconSlug: "python",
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
    key: "radix-ui",
    title: "Radix UI",
    href: "https://www.radix-ui.com/",
    iconSlug: "radixui",
    categories: ["Frontend"],
  },
  {
    key: "base-ui",
    title: "Base UI",
    href: "https://base-ui.com/",
    iconSlug: "mui",
    categories: ["Frontend"],
  },
  {
    key: "motion",
    title: "Motion",
    href: "https://motion.dev/",
    iconSlug: "framer",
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
    key: "tanstack",
    title: "TanStack",
    href: "https://tanstack.com/",
    iconSlug: "reactquery",
    categories: ["Frontend"],
  },
  {
    key: "mobx-state-tree",
    title: "MobX-State-Tree",
    href: "https://mobx-state-tree.js.org/",
    iconSlug: "mobx",
    categories: ["Frontend"],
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

  // ── Design ────────────────────────────────────────────────────────
  {
    key: "figma",
    title: "Figma",
    href: "https://www.figma.com/",
    iconSlug: "figma",
    categories: ["Design"],
  },
  {
    key: "paper",
    title: "Paper",
    href: "https://paper.design/",
    iconSlug: "adobephotoshop",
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
