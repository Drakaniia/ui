import Title from "@/components/layout/main/Title";
import Divider from "@/components/layout/Divider";
import { HEAD, USER } from "@/lib/config";
import { getBaseUrl } from "@/lib/utils";
import type { HeadType } from "@/types";
import type { Metadata } from "next";
import { ContactForm } from "@/features/contact/components/ContactForm";
import Contact from "@/components/layout/main/Contact";

// Validate SEO configuration to ensure all required fields are present
// This helps catch missing or incomplete SEO setup early
if (!HEAD || HEAD.length === 0) {
  console.error("⚠️ HEAD configuration is missing or empty");
}

// Define the current page for SEO configuration
const PAGE = "Contact";

// Get SEO configuration for the current page from the HEAD array
const page = HEAD.find((page: HeadType) => page.page === PAGE) as HeadType;

// Configure comprehensive metadata for SEO and social sharing
// This includes all necessary meta tags for search engines and social media platforms
export const metadata: Metadata = {
  title: page.title,
  description: page.description,
  metadataBase: new URL(getBaseUrl()),
  alternates: {
    canonical: getBaseUrl(page.slug),
  },
  openGraph: {
    title: page.title,
    description: page.description,
    url: getBaseUrl(page.slug),
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: page.title,
    description: page.description,
  },
};

export default async function ContactPage() {
  return (
    <>
      <Divider short={true} />
      <div className="mx-auto flex flex-col">
        <Title as="h1" title={"Contact"} gridId="grid-contact" />
        <Divider plain={true} />
        <div className="border-border relative min-h-52 max-w-full">
          <p className="mx-auto max-w-xl px-4 py-5 text-pretty text-muted-foreground">
            I’m available for remote work. Send a message or email me at{" "}
            <a
              className="link-underline text-link wrap-anywhere"
              href={"mailto:" + USER.email}
            >
              {USER.email}
            </a>
            .
          </p>
          <ContactForm />
        </div>
      </div>
      <Divider short={true} />
      <Contact showSocialLinks={true} />
      <Divider short={true} borderBottom={false} />
    </>
  );
}
