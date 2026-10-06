import type { User } from "@/types";

// --- Positioning copy ---
// Single source of truth for the intro sentences. The hero (via USER.heroTagline),
// the About page intro, and the Home meta description all read from these, so the
// wording can never drift between them.
export const INTRO = "Software Engineer based in Bislig City, Surigao del Sur.";
export const TAGLINE =
  "Passionate about building innovative and unique web applications, combining seamless design with efficient backend solutions, and ensuring practical, user-friendly experiences.";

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
  website: "https://alistair.runs-on.dev",
  jobTitle: "AI Engineer & Design Engineer",
  jobs: [
    {
      title: "Frontend Developer",
      company: "Personal Projects",
      website: "https://alistair.runs-on.dev",
    },
  ],
  about: `
Hello! I am Alistair Ybañez, an AI Engineer & Design Engineer based in Bislig City, Surigao del Sur.

I specialize in building high-quality web and mobile apps using modern technologies.

Connect with me to learn more about my work and projects!
`,
  // Rendered in the hero; the About page reuses the same constants via its Intro component.
  heroTagline: [INTRO, TAGLINE],
  avatar: "/images/about/about-me-desktop.jpg",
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

// Condensed form of TAGLINE for meta descriptions, which are truncated at 160
// characters. Role + clauses are pulled from the same copy as the tagline above.
export const TAGLINE_META = [
  USER.jobTitle,
  "building innovative and unique full-stack web apps —",
  "seamless design, efficient backends, and user-friendly experiences.",
].join(" ");
