import type { LinkItem, NavigationLinkType, SocialLinkType } from "@/types";
import { SITE_INFO } from "./site";
import { CopyrightIcon, FileTextIcon, LockIcon } from "lucide-react";
import {
  UserIcon as AboutMeIcon,
  ArchiveIcon as ArchiveIcon,
  RssIcon as BlogIcon,
  RssIcon as RSSIcon,
  MailIcon as ContactIcon,
  MailIcon as EmailIcon,
  GraduationCapIcon as EducationIcon,
  FileTextIcon as ExperienceIcon,
  HomeIcon,
} from "lucide-react";
import {
  DailyDevBrandIcon as DailyDevIcon,
  FacebookBrandIcon as FacebookIcon,
  GitHubBrandIcon as GitHubIcon,
  LinkedInBrandIcon as LinkedInIcon,
  LLMsIcon,
  SitemapIcon as SiteMapIcon,
  ThreadsBrandIcon as ThreadsIcon,
} from "@/components/common/BrandIcons";
import { truncate } from "@/lib/utils";

// --- Navigation ---
export const NAVIGATION_LINKS: NavigationLinkType[] = [
  {
    icon: HomeIcon,
    href: "/",
    label: "Home",
  },
  {
    icon: AboutMeIcon,
    href: "/about",
    label: "About",
    subNavigationLinks: [
      {
        href: "/about",
        label: "About Me",
        description: truncate("Background and skills", 30),
        icon: AboutMeIcon,
      },
      {
        href: "/experience",
        label: "Experience",
        description: truncate("Background and Experience", 30),
        icon: ExperienceIcon,
      },
      {
        href: "/education",
        label: "Education",
        description: truncate("Education and certifications", 30),
        icon: EducationIcon,
      },
    ],
  },
  {
    icon: ArchiveIcon,
    href: "/projects",
    label: "Projects",
  },
  {
    icon: BlogIcon,
    href: "/blog",
    label: "Blog",
  },
  {
    icon: FileTextIcon,
    href: "/cv",
    label: "CV",
  },
  {
    icon: ContactIcon,
    href: "/contact",
    label: "Contact",
  },
];

export const SOCIAL_LINKS: SocialLinkType[] = [
  {
    href: "mailto:alistairybaez574@gmail.com",
    icon: EmailIcon,
    label: "Email",
  },
  {
    href: "https://www.threads.com/@washme.wepp",
    icon: ThreadsIcon,
    label: "Threads",
  },
  {
    href: "https://github.com/Drakaniia",
    icon: GitHubIcon,
    label: "GitHub",
  },
  {
    href: "https://www.linkedin.com/in/alistair-ybañez-0b50212b2",
    icon: LinkedInIcon,
    label: "LinkedIn",
  },
  {
    href: "https://www.facebook.com/alii.2306",
    icon: FacebookIcon,
    label: "Facebook",
  },
  {
    href: "https://daily.dev/drakaniia",
    icon: DailyDevIcon,
    label: "daily.dev",
  },
];

export const BOTTOM_NAV_LINKS: LinkItem[] = [
  {
    href: `${SITE_INFO.url}/llms.txt`,
    target: "_blank",
    icon: LLMsIcon,
    label: "llms.txt",
    // No ariaLabel: the icon paints its own "AI" glyphs into the DOM text,
    // so the accessible name (visible text) must not be overridden or the
    // label-content-name-mismatch check fails.
  },
  {
    href: "/sitemap.xml",
    icon: SiteMapIcon,
    label: "Sitemap",
    // Same reasoning as llms.txt above: the "SM" glyphs are part of the
    // visible text, so no aria-label override.
  },
  {
    href: "/rss.xml",
    icon: RSSIcon,
    label: "RSS Feed",
    ariaLabel: "Subscribe to RSS feed",
  },
];

export const COPYRIGHT_LINKS: Record<string, LinkItem> = {
  privacy: {
    href: "/privacy",
    icon: LockIcon,
    label: "Privacy Policy",
    ariaLabel: "View privacy policy",
  },
  copyright: {
    icon: CopyrightIcon,
    label: `${new Date().getFullYear()} - All rights reserved.`,
    ariaLabel: "View copyright information",
  },
  terms: {
    href: "/changelog",
    icon: FileTextIcon,
    label: "Changelog",
    ariaLabel: "View changelog",
  },
};
