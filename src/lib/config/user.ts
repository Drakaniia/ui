import type { User } from "@/types";

// --- User ---
export const USER: User = {
  firstName: "Alistair",
  lastName: "Ybañez",
  displayName: "Alistair",
  username: "Drakaniia",
  gender: "male",
  pronouns: "he/him",
  bio: "AI Engineer & Design Engineer based in San Francisco.",
  // Role prefixes that flip in the hero intro item, each with its own static
  // suffix (the suffix stays put while the prefix flips). Mirrors the about
  // page intro ("AI Engineer and Design Engineer") — keep in sync.
  heroRoles: [
    { prefix: "AI", suffix: "Engineer" },
    { prefix: "Design", suffix: "Engineer" },
    { prefix: "Software", suffix: "Engineer" },
    { prefix: "Full Stack", suffix: "Developer" },
  ],
  address: "San Francisco, CA",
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
Hello! I am Alistair Ybañez, an AI Engineer & Design Engineer based in San Francisco.

I specialize in building high-quality web and mobile apps using modern technologies.

Connect with me to learn more about my work and projects!
`,
  // Mirrors the intro sentence in src/features/about/content/about.mdx — keep in sync
  heroTagline:
    "I am an AI Engineer and Design Engineer with about a year of experience, passionate about exploring new technologies and turning ideas into reality through clean architecture, thoughtful design, and production-ready development.",
  avatar: "/images/home/horizontal-profile.jpg",
  ogImage: "/images/open-graph-image.jpg",
  namePronunciationUrl: "",
  timeZone: "America/Los_Angeles",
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
    "san francisco",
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
