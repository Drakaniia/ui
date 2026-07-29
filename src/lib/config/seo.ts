import type { HeadType } from "@/types";
import { truncateDescription, truncateTitle } from "@/lib/utils";

// --- SEO ---
export const KEYWORDS = [
  "hire tim",
  "Tumur Bazarragchaa",
  "Tim Baz",
  "Tumur",
  "Bazarragchaa",
  "Tim",
  "frontend",
  "developer",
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
    title: truncateTitle("Tim | Frontend Developer | 5+ Years Exp"),
    description: truncateDescription(
      "Frontend Developer with 5+ years experience. Pixel-perfect execution in Next.js, React, & TypeScript. Building high-quality, user-centric web & mobile apps.",
    ),
    slug: "/",
  },
  {
    page: "About",
    title: truncateTitle("About Tim | Frontend Developer | 5+ Years Exp"),
    description: truncateDescription(
      "Learn about Tim Baz, a Frontend Developer in San Francisco with 5+ years of experience building web apps with React, Next.js, and TypeScript.",
    ),
    slug: "/about",
  },
  {
    page: "Experience",
    title: truncateTitle("Work Experience | Frontend Developer | 5+ Years Exp"),
    description: truncateDescription(
      "Work experience of Tim, a Frontend Developer based in San Francisco Bay Area.",
    ),
    slug: "/experience",
  },
  {
    page: "Education",
    title: truncateTitle(
      "Education of Tim | Frontend Developer | 5+ Years Exp",
    ),
    description: truncateDescription("Education of Tim, a Frontend Developer."),
    slug: "/education",
  },
  {
    page: "Blog",
    title: truncateTitle("Blog | Frontend Development Insights | Tim"),
    description: truncateDescription(
      "Thoughts on exploring new technologies and turning ideas into reality through code.",
    ),
    slug: "/blog",
  },
  {
    page: "Projects",
    title: truncateTitle("Projects | High-Quality Web & Mobile Apps | Tim"),
    description: truncateDescription(
      "Showcasing applications built with Next.js, React, TypeScript and modern front-end technologies.",
    ),
    slug: "/projects",
  },
  {
    page: "Contact",
    title: truncateTitle(
      "Contact Tim | Hire a Frontend Developer | 5+ Years Exp",
    ),
    description: truncateDescription(
      "Have a project in mind? Let's connect. Open to remote and on-site opportunities in the San Francisco Bay Area.",
    ),
    slug: "/contact",
  },
  {
    page: "Privacy",
    title: truncateTitle("Privacy Policy | Hire Tim"),
    description: truncateDescription(
      "Privacy policy for hiretimsf.com. Learn how your data is collected, used, and protected when visiting this site.",
    ),
    slug: "/privacy",
  },
  {
    page: "Changelog",
    title: truncateTitle(
      "Changelog | Portfolio Website Updates & History",
    ),
    description: truncateDescription(
      "The history and evolution of my portfolio website.",
    ),
    slug: "/changelog",
  },
];
