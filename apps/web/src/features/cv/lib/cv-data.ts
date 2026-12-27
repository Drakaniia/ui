import { USER } from "@/lib/config/user";
import { TECH_STACK, groupByCategory } from "@/lib/config/tech-stack";
import {
  parseCompanyPositions,
  type CompanyPosition,
} from "@/lib/content/company-llm";
import { CV_EXTRA_EXPERIENCE, CV_HONORS, CV_META } from "../config/cv-extras";

export interface CvSocialNetwork {
  network: "LinkedIn" | "GitHub";
  username: string;
  url: string;
}

export interface CvEducationEntry {
  institution: string;
  area: string;
  degree: string;
  startDate?: string;
  endDate?: string;
  date?: string;
  location?: string;
  summary?: string;
  highlights: string[];
}

export interface CvCertificationEntry {
  name: string;
  issuer: string;
  date?: string;
  location?: string;
  summary?: string;
  highlights: string[];
  url?: string;
}

export interface CvExperienceEntry {
  company: string;
  position: string;
  startDate?: string;
  endDate?: string;
  date?: string;
  location?: string;
  summary?: string;
  highlights: string[];
}

export interface CvProjectEntry {
  name: string;
  slug: string;
  startDate?: string;
  endDate?: string;
  date?: string;
  summary: string;
  highlights: string[];
  techStacks: string[];
  url?: string;
}

export interface CvSkillGroup {
  label: string;
  details: string;
}

export interface CvData {
  name: string;
  headline: string;
  location: string;
  email: string;
  phone: string;
  website: string;
  socialNetworks: CvSocialNetwork[];
  education: CvEducationEntry[];
  experience: CvExperienceEntry[];
  projects: CvProjectEntry[];
  certifications: CvCertificationEntry[];
  honors: string[];
  skills: CvSkillGroup[];
}

export interface CvProjectInput {
  slug: string;
  title: string;
  description: string;
  fromDate?: string | number;
  toDate?: string | number;
  websiteUrl?: string;
  githubUrl?: string;
  techStacks?: string[];
  featured?: boolean;
  showOnPortfolio?: boolean;
  showOnCv?: boolean;
  weight?: number;
}

const MONTH_NAMES = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "June",
  "July",
  "Aug",
  "Sept",
  "Oct",
  "Nov",
  "Dec",
] as const;

/** Normalizes portfolio date strings (`MM/DD/YYYY`, `MM/YYYY`, `YYYY-MM-DD`, `Present`) to RenderCV `YYYY-MM` or `present`. */
export function toRenderCvDate(raw?: string | number): string | undefined {
  if (raw === undefined || raw === null) return undefined;
  const trimmed = String(raw).trim();
  if (!trimmed || /^tbd$/i.test(trimmed)) return undefined;
  if (/^present$/i.test(trimmed)) return "present";

  const iso = /^(\d{4})-(\d{1,2})(?:-\d{1,2})?$/.exec(trimmed);
  if (iso) {
    return `${iso[1]}-${iso[2]!.padStart(2, "0")}`;
  }

  const slashMdy = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(trimmed);
  if (slashMdy) {
    return `${slashMdy[3]}-${slashMdy[1]!.padStart(2, "0")}`;
  }

  const slashMy = /^(\d{1,2})\/(\d{4})$/.exec(trimmed);
  if (slashMy) {
    return `${slashMy[2]}-${slashMy[1]!.padStart(2, "0")}`;
  }

  if (/^\d{4}$/.test(trimmed)) return trimmed;
  return undefined;
}

/** Formats a RenderCV date (`YYYY-MM`, `YYYY`, `present`) for display in the web CV. */
export function formatCvDate(value?: string): string {
  if (!value) return "";
  if (value === "present") return "present";
  const ym = /^(\d{4})-(\d{2})$/.exec(value);
  if (ym) {
    const monthIndex = Number(ym[2]) - 1;
    const label = MONTH_NAMES[monthIndex];
    if (label) return `${label} ${ym[1]}`;
  }
  return value;
}

export function formatCvDateRange(entry: {
  startDate?: string;
  endDate?: string;
  date?: string;
}): string {
  if (entry.date) return formatCvDate(entry.date);
  if (entry.startDate && entry.endDate) {
    if (entry.startDate === entry.endDate) return formatCvDate(entry.startDate);
    return `${formatCvDate(entry.startDate)} – ${formatCvDate(entry.endDate)}`;
  }
  return formatCvDate(entry.endDate ?? entry.startDate);
}

function dateSortScore(raw?: string | number): number {
  const normalized = toRenderCvDate(raw);
  if (!normalized) return 0;
  if (normalized === "present") return 999999;
  const parts = normalized.split("-");
  const year = Number(parts[0] ?? 0);
  const month = Number(parts[1] ?? 1);
  return year * 100 + month;
}

/**
 * Selects projects for the CV:
 * - Skips projects explicitly marked `showOnCv: false`
 * - Skips hidden projects (`showOnPortfolio === false`) unless `showOnCv === true`
 * - Pins `showOnCv: true` first, then ranks by `weight` desc, `featured`, and recency
 * - Includes all eligible projects unless `maxProjects` is provided
 */
export function selectCvProjects(
  projects: CvProjectInput[],
  maxProjects?: number,
): CvProjectInput[] {
  const eligible = projects.filter((p) => {
    if (p.showOnCv === false) return false;
    if (p.showOnPortfolio === false && p.showOnCv !== true) return false;
    return true;
  });

  const sorted = [...eligible].sort((a, b) => {
    const pinnedDiff =
      Number(b.showOnCv === true) - Number(a.showOnCv === true);
    if (pinnedDiff !== 0) return pinnedDiff;

    const weightDiff = (b.weight ?? 0) - (a.weight ?? 0);
    if (weightDiff !== 0) return weightDiff;

    const featuredDiff =
      Number(Boolean(b.featured)) - Number(Boolean(a.featured));
    if (featuredDiff !== 0) return featuredDiff;

    return (
      dateSortScore(b.toDate ?? b.fromDate) -
      dateSortScore(a.toDate ?? a.fromDate)
    );
  });

  return maxProjects !== undefined ? sorted.slice(0, maxProjects) : sorted;
}

/** Splits an MDX description into an optional summary paragraph and bullet highlights. */
export function splitDescription(description: string): {
  summary?: string;
  highlights: string[];
} {
  const summaryLines: string[] = [];
  const highlights: string[] = [];

  for (const rawLine of description.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line) continue;
    if (line.startsWith("- ")) {
      highlights.push(line.slice(2).trim());
    } else if (highlights.length === 0) {
      summaryLines.push(line);
    } else {
      highlights[highlights.length - 1] += ` ${line}`;
    }
  }

  return {
    summary: summaryLines.length > 0 ? summaryLines.join(" ") : undefined,
    highlights,
  };
}

function parseDegreeAndArea(title: string): { degree: string; area: string } {
  const bsMatch = /^Bachelor of Science in (.+)$/i.exec(title);
  if (bsMatch) {
    return { degree: "BS", area: bsMatch[1]!.trim() };
  }
  if (/TVL Track|Senior High/i.test(title)) {
    return {
      degree: "SHS",
      area: title.replace(/\s*[—-]\s*TVL Track$/i, "").trim(),
    };
  }
  return { degree: "", area: title };
}

function toEducationEntry(pos: CompanyPosition): CvEducationEntry {
  const { degree, area } = parseDegreeAndArea(pos.title);
  const { summary, highlights } = splitDescription(pos.description);
  const startDate = toRenderCvDate(pos.fromDate);
  const endDate = toRenderCvDate(pos.toDate);

  return {
    institution: pos.companyName,
    area,
    degree,
    startDate,
    endDate,
    location: pos.companyLocation,
    summary,
    highlights,
  };
}

function toCertificationEntry(pos: CompanyPosition): CvCertificationEntry {
  const { summary, highlights } = splitDescription(pos.description);
  const metaParts: string[] = [];
  if (pos.totalHours) metaParts.push(`${pos.totalHours} hours`);
  if (pos.skills.length > 0) metaParts.push(`Topics: ${pos.skills.join(", ")}`);

  return {
    name: `${pos.title} — ${pos.companyName}`,
    issuer: pos.companyName,
    date: toRenderCvDate(pos.issuedDate),
    location: pos.companyLocation,
    summary: metaParts.length > 0 ? metaParts.join(" · ") : summary,
    highlights,
    url: pos.companyWebsite || undefined,
  };
}

function toExperienceEntry(pos: CompanyPosition): CvExperienceEntry {
  const { summary, highlights } = splitDescription(pos.description);
  const startDate = toRenderCvDate(pos.fromDate);
  const endDate = toRenderCvDate(pos.toDate);

  return {
    company: pos.companyName,
    position: pos.title,
    startDate,
    endDate,
    location: pos.companyLocation,
    summary,
    highlights,
  };
}

function toProjectEntry(project: CvProjectInput): CvProjectEntry {
  const startDate = toRenderCvDate(project.fromDate);
  const endDate = toRenderCvDate(project.toDate);
  const sameMonth = Boolean(startDate && endDate && startDate === endDate);
  const techStacks = project.techStacks ?? [];

  return {
    name: project.title,
    slug: project.slug,
    ...(sameMonth ? { date: startDate } : { startDate, endDate }),
    summary: project.description,
    highlights:
      techStacks.length > 0 ? [`Technologies: ${techStacks.join(", ")}`] : [],
    techStacks,
    url: project.websiteUrl || project.githubUrl || undefined,
  };
}

function buildSkillGroups(): CvSkillGroup[] {
  const grouped = groupByCategory(TECH_STACK);
  const seen = new Set<string>();

  const take = (categories: string[]): string[] => {
    const titles: string[] = [];
    for (const cat of categories) {
      for (const item of grouped[cat] ?? []) {
        if (seen.has(item.title)) continue;
        seen.add(item.title);
        titles.push(item.title);
      }
    }
    return titles;
  };

  const rows: Array<{ label: string; items: string[] }> = [
    { label: "Languages", items: take(["Language"]) },
    { label: "Frontend", items: take(["Frontend"]) },
    { label: "Backend & Databases", items: take(["Backend & Database"]) },
    { label: "AI & ML", items: take(["AI & ML"]) },
    { label: "Cloud & DevOps", items: take(["Cloud & DevOps"]) },
    {
      label: "Tools & Design",
      items: take(["Workflow & AI", "Analytics", "Design"]),
    },
  ];

  return rows
    .filter((row) => row.items.length > 0)
    .map((row) => ({ label: row.label, details: row.items.join(", ") }));
}

export function buildCvData(params: {
  projects: CvProjectInput[];
  experienceMdx: string;
  educationMdx: string;
  maxProjects?: number;
}): CvData {
  const experiencePositions = parseCompanyPositions(params.experienceMdx);
  const educationPositions = parseCompanyPositions(params.educationMdx);

  const education = educationPositions
    .filter((p) => p.employmentType !== "Certification")
    .map(toEducationEntry);

  const certifications = educationPositions
    .filter((p) => p.employmentType === "Certification")
    .map(toCertificationEntry);

  const experience: CvExperienceEntry[] = [
    ...experiencePositions.map(toExperienceEntry),
    ...CV_EXTRA_EXPERIENCE,
  ];

  const projects = selectCvProjects(params.projects, params.maxProjects).map(
    toProjectEntry,
  );

  return {
    name: CV_META.fullName,
    headline: USER.jobTitle,
    location: USER.address,
    email: USER.email,
    phone: CV_META.phone,
    website: USER.website,
    socialNetworks: [
      {
        network: "LinkedIn",
        username: CV_META.linkedinUsername,
        url: `https://linkedin.com/in/${CV_META.linkedinUsername}`,
      },
      {
        network: "GitHub",
        username: CV_META.githubUsername,
        url: `https://github.com/${CV_META.githubUsername}`,
      },
    ],
    education,
    experience,
    projects,
    certifications,
    honors: CV_HONORS,
    skills: buildSkillGroups(),
  };
}
