import type { CvExperienceEntry } from "../lib/cv-data";

export const CV_PDF_PUBLIC_PATH = "/cv/Alistair_M_Ybanez_CV.pdf";
export const CV_PDF_DOWNLOAD_NAME = "Alistair_M_Ybanez_CV.pdf";

export const CV_META = {
  fullName: "Alistair M. Ybañez",
  phone: "+63 962 394 1624",
  linkedinUsername: "alistair-ybañez-0b50212b2",
  githubUsername: "Drakaniia",
} as const;

/**
 * Competition & hackathon entries preserved from RenderCV that do not live in
 * `experience.mdx` (they are documented in blog posts).
 */
export const CV_EXTRA_EXPERIENCE: CvExperienceEntry[] = [
  {
    company: "ASEAN P2A Hackathon 2026",
    position:
      "Main Programmer — BukSU HealthBridge (Public Health & Telemedicine)",
    startDate: "2026-04",
    endDate: "present",
    location: "Bukidnon State University Institutional Hub",
    summary:
      "Represented Bukidnon State University building ClinIQ AI, a mobile-first cardiovascular risk prevention system.",
    highlights: [
      "Engineered the end-to-end ML risk assessment pipeline and mobile experience for preventive CVD screening across ASEAN contexts",
      "Theme: AI for a Resilient ASEAN — Innovation, Sustainability, and Humanity",
    ],
  },
  {
    company: "AI Sports Master Cup — Philippine Qualifiers",
    position: "Competitor",
    date: "2025-03",
    location: "Virtual Competition (MiceNeurol)",
    summary:
      "Competed through BukSU's SMART Classroom representing the university in AI problem-solving challenges.",
    highlights: [
      "Collaborated on rapid AI prototyping challenges and won team rounds against national university participants",
    ],
  },
];

export const CV_HONORS: string[] = [
  "Best in Statistical Excellence in Data Analysis Presentation — Practical Research II, Saint Vincent de Paul Diocesan College (2023)",
  "Best in Statistical Excellence in Data Analysis Presentation — Inquiry, Investigation, and Immersion, Saint Vincent de Paul Diocesan College (2024)",
];
