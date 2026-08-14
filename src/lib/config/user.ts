import type { User } from "@/types";

// --- User ---
export const USER: User = {
  firstName: "Alistair",
  lastName: "Ybañez",
  displayName: "Alistair",
  username: "Alistair",
  gender: "male",
  pronouns: "he/him",
  bio: "AI Engineer & Design Engineer based in Bislig City, Surigao del Sur.",
  // Role prefixes that flip in the hero intro item, each with its own static
  // suffix (the suffix stays put while the prefix flips). Mirrors the about
  // page intro ("AI Engineer and Design Engineer") — keep in sync.
  heroRoles: [
    { prefix: "AI", suffix: "Engineer" },
    { prefix: "Design", suffix: "Engineer" },
    { prefix: "Software", suffix: "Engineer" },
    { prefix: "Full Stack", suffix: "Developer" },
  ],
  address: "Bislig City, Surigao del Sur",
  phoneNumber: "", // E.164 format, base64 encoded
  email: "alistairybaez574@gmail.com",
  website: "https://drakaniia.com",
  jobTitle: "AI Engineer & Design Engineer",
  jobs: [
    {
      title: "Frontend Developer",
      company: "Personal Projects",
      website: "https://drakaniia.com",
    },
  ],
  about: `
Hello! I am Alistair Ybañez, an AI Engineer & Design Engineer based in Bislig City, Surigao del Sur.

I specialize in building high-quality web and mobile apps using modern technologies.

Connect with me to learn more about my work and projects!
`,
  // Mirrors the intro sentences in src/features/about/content/about.mdx — keep in sync
  heroTagline: [
    "I am an AI Engineer and Design Engineer with about a year of experience.",
    "I'm passionate about exploring new technologies and turning ideas into reality through clean architecture, thoughtful design, and production-ready development.",
  ],
  avatar: "/images/about/about-me-mobile.jpg",
  ogImage: "/images/open-graph-image.jpg",
  namePronunciationUrl: "",
  timeZone: "Asia/Manila",
  keywords: [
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
    "kotlin",
    "jetpack compose",
    "node.js",
    "react",
    "next.js",
    "supabase",
    "tailwindcss",
    "css",
    "html",
    "web development",
  ],
  dateCreated: "2025-12-11", // YYYY-MM-DD
};
