import React from "react";
import Link from "next/link";

import { InteractiveAlistairWordmark } from "@/components/common/AlistairWordmark";
import {
  AUTHOR,
  SOCIAL_LINKS,
  SOURCE_CODE_GITHUB_URL,
  USER,
} from "@/lib/config";
import { cn } from "@/lib/utils";

// Kept as a literal (like chanhdai.com's footer) so the title block always
// shows the production domain even when `NEXT_PUBLIC_APP_URL` points at
// localhost during development.
const SITE_TITLE = "alistair.runs-on.dev";

const STACK = [
  "TypeScript",
  "Next.js",
  "React",
  "Tailwind CSS",
  "Supabase",
  "Motion",
  "Corepass Remy",
];

const INSPIRED_BY = [
  "Chanhdai.com",
  "Dub.co",
  "Tailwind CSS",
  "shadcn/ui",
  "Vercel",
  "Geist",
];

// Order matters — these render with separators between them.
const FOOTER_ICON_LINKS = SOCIAL_LINKS.filter((link) =>
  ["GitHub", "LinkedIn", "Threads", "Facebook"].includes(link.label),
);

export default function Footer() {
  return (
    <footer className="max-w-screen overflow-x-clip px-2">
      <div className="mx-auto w-full max-w-5xl border-x border-edge">
        <div className="relative">
          <div className="screen-line-top screen-line-bottom flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 px-4 py-3 font-mono text-sm">
            <span className="font-medium">{SITE_TITLE}</span>
            <span className="font-sans text-muted-foreground">{USER.bio}</span>
          </div>

          <dl className="grid grid-cols-2 gap-px bg-edge font-mono md:grid-cols-4">
            <Field label="Crafted by">
              <a
                className="link-underline"
                href={AUTHOR.threadsUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                {AUTHOR.threadsAddress}
              </a>
            </Field>

            <Field label="Deployed on">Vercel</Field>

            <Field label="Source code">
              <a
                className="link-underline"
                href={SOURCE_CODE_GITHUB_URL}
                target="_blank"
                rel="noopener noreferrer"
              >
                GitHub
              </a>
            </Field>

            <Field label="License">
              <a
                className="link-underline"
                href={`${SOURCE_CODE_GITHUB_URL}/blob/main/LICENSE`}
                target="_blank"
                rel="noopener noreferrer"
              >
                MIT License
              </a>
            </Field>

            <Field label="Typeface">Geist</Field>

            <Field label="Analytics">Vercel Analytics</Field>

            <Field label="Location">{USER.address}</Field>

            <Field label="Status">Open to work</Field>

            <Field className="col-span-2" label="Stack">
              <ul className="flex flex-col gap-0.5">
                {STACK.map((entry) => (
                  <li key={entry}>{entry}</li>
                ))}
              </ul>
            </Field>

            <Field className="col-span-2" label="Connect">
              <ul className="flex flex-col gap-0.5">
                {SOCIAL_LINKS.map((link) => (
                  <li key={link.label}>
                    <a
                      className="link-underline"
                      href={link.href}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </Field>

            <Field className="col-span-2 md:col-span-4" label="Inspired by">
              <ol className="-mx-4 grid grid-cols-2 gap-x-px gap-y-0.5 font-sans md:grid-cols-4">
                {INSPIRED_BY.map((name, index) => (
                  <li className="flex gap-2 px-4" key={name}>
                    {/* Hidden: the list element already conveys the position. */}
                    <span
                      className="font-mono text-muted-foreground/80"
                      aria-hidden
                    >
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    {name}
                  </li>
                ))}
              </ol>
            </Field>
          </dl>
        </div>

        <div className="screen-line-top screen-line-bottom after:z-1 after:bg-border">
          <div className="stripe-divider h-4" />
        </div>

        <div className="screen-line-bottom flex flex-col items-center justify-center gap-x-4 gap-y-3 px-4 py-3 text-sm text-muted-foreground sm:flex-row sm:justify-between">
          <div className="flex flex-col flex-wrap items-center gap-x-3 gap-y-1 sm:flex-row">
            <span>
              © {new Date().getFullYear()} {AUTHOR.name}.
            </span>
            <Link className="link-underline" href="/privacy">
              Privacy Policy
            </Link>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 font-mono text-xs">
            <Link className="link-underline" href="/llms.txt" target="_blank">
              llms.txt
            </Link>
            <Link className="link-underline" href="/sitemap.xml">
              Sitemap
            </Link>
            <Link className="link-underline" href="/rss.xml">
              RSS
            </Link>
            <a className="link-underline" href="https://ui.drakaniia.com">
              UI library
            </a>
          </div>

          <div className="flex items-center gap-3">
            {FOOTER_ICON_LINKS.map((link, index) => {
              const Icon = link.icon;
              return (
                <React.Fragment key={link.label}>
                  <a
                    className="flex items-center transition-[color] hover:text-foreground"
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${link.label} Profile`}
                  >
                    <Icon className="size-4" />
                  </a>
                  {index < FOOTER_ICON_LINKS.length - 1 && <Separator />}
                </React.Fragment>
              );
            })}
          </div>
        </div>
      </div>

      <InteractiveAlistairWordmark />
    </footer>
  );
}

function Separator({ className, ...props }: React.ComponentProps<"div">) {
  return <div className={cn("flex h-11 w-px bg-edge", className)} {...props} />;
}

function Field({
  className,
  label,
  children,
}: {
  className?: string;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div
      className={cn(
        "flex min-w-0 flex-col gap-1 bg-background px-4 py-3",
        className,
      )}
    >
      <dt className="text-[0.625rem]/4 font-medium tracking-wider text-muted-foreground uppercase">
        {label}
      </dt>
      <dd className="text-sm">{children}</dd>
    </div>
  );
}
