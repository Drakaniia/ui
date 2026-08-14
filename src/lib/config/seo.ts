import type { HeadType } from "@/types";
import { truncate } from "@/lib/utils";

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
  "bislig city",
  "surigao del sur",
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
    title: truncate("Alistair | AI Engineer & Design Engineer"),
    description: truncate(
      "AI Engineer & Design Engineer building full-stack applications with AI. Clean architecture, thoughtful design, and production-ready development.",
    ),
    slug: "/",
  },
  {
    page: "About",
    title: truncate("About Alistair | AI Engineer & Design Engineer"),
    description: truncate(
      "Learn about Alistair Ybañez, an AI Engineer & Design Engineer based in Bislig City, Surigao del Sur.",
    ),
    slug: "/about",
  },
  {
    page: "Experience",
    title: truncate("Work Experience | AI Engineer & Design Engineer"),
    description: truncate(
      "Work experience of Alistair, an AI Engineer & Design Engineer based in Bislig City, Surigao del Sur.",
    ),
    slug: "/experience",
  },
  {
    page: "Education",
    title: truncate("Education of Alistair | AI Engineer & Design Engineer"),
    description: truncate(
      "Education of Alistair, an AI Engineer & Design Engineer.",
    ),
    slug: "/education",
  },
  {
    page: "Blog",
    title: truncate("Blog | AI Engineering Insights | Alistair"),
    description: truncate(
      "Thoughts on exploring new technologies and turning ideas into reality through code.",
    ),
    slug: "/blog",
  },
  {
    page: "Projects",
    title: truncate("Projects | High-Quality Web & Mobile Apps | Alistair"),
    description: truncate(
      "Showcasing applications built with Next.js, React, TypeScript and modern front-end technologies.",
    ),
    slug: "/projects",
  },
  {
    page: "Contact",
    title: truncate("Contact Alistair | AI Engineer & Design Engineer"),
    description: truncate(
      "Have a project in mind? Let's connect. Open to remote and on-site opportunities in Bislig City, Surigao del Sur.",
    ),
    slug: "/contact",
  },
  {
    page: "Privacy",
    title: truncate("Privacy Policy | Alistair"),
    description: truncate(
      "Privacy policy for drakaniia.com. Learn how your data is collected, used, and protected when visiting this site.",
    ),
    slug: "/privacy",
  },
  {
    page: "Changelog",
    title: truncate("Changelog | Portfolio Website Updates & History"),
    description: truncate("The history and evolution of my portfolio website."),
    slug: "/changelog",
  },
];
