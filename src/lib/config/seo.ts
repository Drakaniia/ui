import type { HeadType } from "@/types";
import { truncateDescription, truncateTitle } from "@/lib/utils";

// --- SEO ---
export const KEYWORDS = [
  "Alistair Ybañez",
  "Alistair",
  "Ybañez",
  "frontend",
  "developer",
  "ai engineer",
  "design engineer",
  "software engineer",
  "hire",
  "san francisco",
  "javascript",
  "typescript",
  "node.js",
  "react",
  "next.js",
  "supabase",
  "tailwindcss",
  "css",
  "html",
  "web development",
];

export const FAVICONS = {
  icon: [
    { url: "/favicons/favicon.ico", type: "image/x-icon" },
    { url: "/favicons/favicon-32x32.png", sizes: "32x32", type: "image/png" },
    {
      url: "/favicons/android-icon-192x192.png",
      sizes: "192x192",
      type: "image/png",
    },
  ],
  apple: [
    { url: "/favicons/apple-icon.png" },
    {
      url: "/favicons/apple-icon-180x180.png",
      sizes: "180x180",
      type: "image/png",
    },
  ],
  other: [
    {
      rel: "apple-touch-icon-precomposed",
      url: "/favicons/apple-icon-precomposed.png",
    },
  ],
};

export const OPEN_GRAPH = {
  image: "/images/open-graph-image.jpg",
  twitterImage: "/images/twitter-image.jpg",
};

export const HEAD: HeadType[] = [
  {
    page: "Home",
    title: truncateTitle("Alistair | AI Engineer & Design Engineer"),
    description: truncateDescription(
      "AI Engineer & Design Engineer building full-stack applications with AI. Clean architecture, thoughtful design, and production-ready development.",
    ),
    slug: "/",
  },
  {
    page: "About",
    title: truncateTitle("About Alistair | AI Engineer & Design Engineer"),
    description: truncateDescription(
      "Learn about Alistair Ybañez, an AI Engineer & Design Engineer based in San Francisco Bay Area.",
    ),
    slug: "/about",
  },
  {
    page: "Experience",
    title: truncateTitle("Work Experience | AI Engineer & Design Engineer"),
    description: truncateDescription(
      "Work experience of Alistair, an AI Engineer & Design Engineer based in San Francisco Bay Area.",
    ),
    slug: "/experience",
  },
  {
    page: "Education",
    title: truncateTitle(
      "Education of Alistair | AI Engineer & Design Engineer",
    ),
    description: truncateDescription(
      "Education of Alistair, an AI Engineer & Design Engineer.",
    ),
    slug: "/education",
  },
  {
    page: "Blog",
    title: truncateTitle("Blog | AI Engineering Insights | Alistair"),
    description: truncateDescription(
      "Thoughts on exploring new technologies and turning ideas into reality through code.",
    ),
    slug: "/blog",
  },
  {
    page: "Projects",
    title: truncateTitle(
      "Projects | High-Quality Web & Mobile Apps | Alistair",
    ),
    description: truncateDescription(
      "Showcasing applications built with Next.js, React, TypeScript and modern front-end technologies.",
    ),
    slug: "/projects",
  },
  {
    page: "Contact",
    title: truncateTitle("Contact Alistair | AI Engineer & Design Engineer"),
    description: truncateDescription(
      "Have a project in mind? Let's connect. Open to remote and on-site opportunities in the San Francisco Bay Area.",
    ),
    slug: "/contact",
  },
  {
    page: "Privacy",
    title: truncateTitle("Privacy Policy | Alistair"),
    description: truncateDescription(
      "Privacy policy for drakaniia.com. Learn how your data is collected, used, and protected when visiting this site.",
    ),
    slug: "/privacy",
  },
  {
    page: "Changelog",
    title: truncateTitle("Changelog | Portfolio Website Updates & History"),
    description: truncateDescription(
      "The history and evolution of my portfolio website.",
    ),
    slug: "/changelog",
  },
];
