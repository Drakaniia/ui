import type { LinkItem, NavigationLinkType, SocialLinkType } from "@/types";
import { SITE_INFO } from "./site";
import {
  CopyrightIcon, FileTextIcon, LockIcon,
} from "lucide-react";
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
  FacebookBrandIcon as FacebookIcon,
  GitHubBrandIcon as GitHubIcon,
  LinkedInBrandIcon as LinkedInIcon,
  LLMsIcon,
  SitemapIcon as SiteMapIcon,
  StravaBrandIcon as StravaIcon,
  XBrandIcon as XPlatformIcon,
} from "@/components/common/BrandIcons";
import { truncateDescription } from "@/lib/utils";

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
        description: truncateDescription("Background and skills", 30),
        icon: AboutMeIcon,
      },
      {
        href: "/experience",
        label: "Experience",
        description: truncateDescription("Background and Experience", 30),
        icon: ExperienceIcon,
      },
      {
        href: "/education",
        label: "Education",
        description: truncateDescription("Education and certifications", 30),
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
    href: "https://x.com/hiretimsf",
    icon: XPlatformIcon,
    label: "X (Twitter)",
  },
  {
    href: "https://github.com/hiretimsf",
    icon: GitHubIcon,
    label: "GitHub",
  },
  {
    href: "https://www.linkedin.com/in/hiretimsf/",
    icon: LinkedInIcon,
    label: "LinkedIn",
  },
  {
    href: "https://www.facebook.com/hiretimsf/",
    icon: FacebookIcon,
    label: "Facebook",
  },
  {
    href: "https://www.strava.com/athletes/128944314",
    icon: StravaIcon,
    label: "Strava",
  },
];

export const BOTTOM_NAV_LINKS: LinkItem[] = [
  {
    href: `${SITE_INFO.url}/llms.txt`,
    target: "_blank",
    icon: LLMsIcon,
    label: "llms.txt",
    ariaLabel: "View llms.txt",
  },
  {
    href: "/sitemap.xml",
    icon: SiteMapIcon,
    label: "Sitemap",
    ariaLabel: "View website sitemap",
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
