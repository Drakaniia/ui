"use client";

import { Button } from "@/components/ui/button";
import { SOCIAL_LINKS } from "@/lib/config";
import { trackEvent } from "@/lib/utils";
import Link from "next/link";
import ImageWithLoader from "@/components/common/ImageWithLoader";

interface ContactMeProps {
  className?: string;
  heading?: string;
  description?: string;
  buttonText?: string;
  showSocialLinks?: boolean;
  backgroundImage?: string;
  portraitImage?: string;
}

// Same portrait the /about banner paints, so the footer figure matches the
// page banner instead of shipping a second, different cutout.
const DEFAULT_PORTRAIT = "/images/about/profile-banner.png";

const Contact = ({
  className = "",
  heading = "Looking for a Software Engineer?",
  description = "I'm available for remote work.",
  buttonText = "Contact Me",
  showSocialLinks = false,
  backgroundImage = "/images/background.webp",
  portraitImage = DEFAULT_PORTRAIT,
}: ContactMeProps) => {
  return (
    <section
      id="contact"
      // Decorative full-bleed background rendered as a CSS background so it
      // never participates in layout (no CLS) and never competes for LCP.
      // Previously a lazy next/image `fill` image here scored CLS 0.76 and
      // became the LCP element on /projects and /blog.
      // Vertical padding lives on the text column, not the section, so the
      // portrait can still bleed to the section's bottom edge like the /about
      // banner. Padding below the figure would expose the photo's own lower
      // crop as a floating hard edge.
      className={`relative mx-auto flex max-w-2xl flex-col bg-cover bg-center px-6 lg:mx-0 lg:max-w-none lg:flex-row lg:items-stretch lg:px-10 ${className}`}
      style={{ backgroundImage: `url("${backgroundImage}")` }}
      aria-labelledby="contact-heading"
    >
      <div className="w-full flex-auto py-12 text-center sm:text-left lg:self-center lg:py-16">
        <h2
          id="contact-heading"
          className="text-white z-10 text-center text-3xl font-semibold tracking-tight text-pretty sm:text-left sm:text-4xl lg:text-5xl"
        >
          {heading}
        </h2>
        <p className="text-white/80 mt-4 text-center text-base/7 text-pretty sm:mt-6 sm:text-left sm:text-lg">
          {description}
        </p>

        {showSocialLinks ? (
          <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3">
            {SOCIAL_LINKS.map((link) => (
              <Button
                key={link.label}
                asChild
                variant="outline"
                className="corner-squircle text-white rounded-xl bg-transparent border-white/20 hover:bg-background/10 dark:bg-background/5"
                onClick={() => {
                  trackEvent({
                    name: "social_link_clicked",
                    properties: {
                      platform: link.label,
                      url: link.href,
                      source: "contact_section",
                    },
                  });
                }}
              >
                <Link
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <link.icon className="size-4" />
                  {link.label}
                </Link>
              </Button>
            ))}
          </div>
        ) : (
          <div className="mt-6">
            <Button
              asChild
              variant="outline"
              className="corner-squircle text-white rounded-xl bg-transparent border-white/20 hover:bg-background/10 dark:bg-background/5"
              onClick={() => {
                trackEvent({
                  name: "cta_contact_me_clicked",
                  properties: {
                    source: "home_page_cta",
                  },
                });
              }}
            >
              <Link href="/contact">{buttonText}</Link>
            </Button>
          </div>
        )}
      </div>
      <div className="flex-none lg:w-[26rem] lg:translate-x-8 xl:w-[28rem] xl:translate-x-10">
        {/* Mirrors the /about banner: the portrait is contained inside a
            fixed-height box pinned to the section's bottom edge, so the
            photo's own top margin becomes the space above the figure.
            `min-h` keeps the figure at a readable size on wide screens where
            the text column alone is shorter than the portrait. */}
        <div className="relative mx-auto h-72 w-full max-w-64 sm:h-80 sm:max-w-72 lg:h-full lg:min-h-[26rem] lg:max-w-none">
          <ImageWithLoader
            alt="Portrait of Alistair, a Software Engineer"
            src={portraitImage}
            fill
            className="object-contain object-bottom"
            sizes="(max-width: 1024px) 288px, (max-width: 1280px) 448px, 480px"
          />
        </div>
      </div>
    </section>
  );
};

export default Contact;
