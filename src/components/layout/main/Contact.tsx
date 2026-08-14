"use client";

import { Button } from "@/components/ui/button";
import { SOCIAL_LINKS } from "@/lib/config";
import { trackEvent } from "@/lib/utils";
import Image from "next/image";
import Link from "next/link";

interface ContactMeProps {
  className?: string;
  heading?: string;
  description?: string;
  buttonText?: string;
  imageAlt?: string;
  showSocialLinks?: boolean;
  backgroundImage?: string;
  image?: string;
}

const Contact = ({
  className = "",
  heading = "Looking for an AI Engineer & Design Engineer?",
  description = "I'm available for in-person or remote work.",
  buttonText = "Contact Me",
  imageAlt = "Professional AI engineer and design engineer ready to collaborate on projects",
  showSocialLinks = false,
  backgroundImage = "/images/background.jpg",
  image = "/images/contact-me.png",
}: ContactMeProps) => {
  return (
    <section
      id="contact"
      // Decorative full-bleed background rendered as a CSS background so it
      // never participates in layout (no CLS) and never competes for LCP.
      // Previously a lazy next/image `fill` image here scored CLS 0.76 and
      // became the LCP element on /projects and /blog.
      className={`relative mx-auto flex max-w-2xl flex-col bg-cover bg-center px-6 pt-16 lg:mx-0 lg:max-w-none lg:flex-row lg:items-center lg:pt-0 ${className}`}
      style={{ backgroundImage: `url("${backgroundImage}")` }}
      aria-labelledby="contact-heading"
    >
      <div className="w-full flex-auto px-6 text-center sm:text-left">
        <h2
          id="contact-heading"
          className="text-white z-10 text-center text-4xl font-semibold tracking-tight text-pretty sm:text-left sm:text-5xl"
        >
          {heading}
        </h2>
        <p className="text-white/80 mt-6 text-center text-lg/8 text-pretty sm:text-left sm:text-lg">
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
      <div className="flex-none">
        <Image
          alt={imageAlt}
          src={image}
          width={400}
          height={400}
          className="z-10 h-96 w-full rounded-2xl object-cover lg:aspect-square lg:h-auto lg:max-w-sm"
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 400px"
        />
      </div>
    </section>
  );
};

export default Contact;
