"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import type { Transition, Variants } from "motion/react";
import { Button } from "@drakaniia/ui/button";
import Section from "@/components/layout/main/Section";
import ImageWithLoader from "@/components/common/ImageWithLoader";
import BrowserWrapper from "@/components/common/BrowserWrapper";
import { TextFlip } from "@/components/text-flip";
import { FoldText } from "@/components/fold-text";
import { USER } from "@/lib/config";
import Link from "next/link";
import {
  CodeXmlIcon,
  LightbulbIcon,
  MapPinIcon,
  PhoneIcon,
  GlobeIcon,
  BriefcaseBusinessIcon,
  UserIcon,
} from "lucide-react";

const flipVariants: Variants = {
  initial: { y: "-25%", opacity: 0 },
  animate: {
    y: "0%",
    opacity: 1,
    transition: { ease: [0.22, 1, 0.36, 1] },
  },
  exit: {
    y: "45%",
    opacity: 0,
    transition: { ease: "easeIn" },
  },
};

const flipTransition: Transition = { duration: 0.4 };

function HeroContent() {
  const prefersReducedMotion = useReducedMotion();
  const [isPlaying, setIsPlaying] = useState(true);
  const [roleIndex, setRoleIndex] = useState(0);
  const isHydrated = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
  const reduceMotion = isHydrated && prefersReducedMotion;

  // Pause the role flip while the browser tab is hidden.
  useEffect(() => {
    const handleVisibilityChange = () => setIsPlaying(!document.hidden);
    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () =>
      document.removeEventListener("visibilitychange", handleVisibilityChange);
  }, []);

  return (
    <div className="flex min-w-0 flex-col justify-center gap-5 px-5 py-6 text-left sm:px-8 sm:py-8">
      <div>
        <Link
          href="/contact"
          className="inline-flex items-center gap-2.5 text-sm font-medium text-link hover:underline underline-offset-4"
        >
          <span
            aria-hidden="true"
            className="size-2 rounded-full bg-brand-red ring-4 ring-brand-red/15"
          />
          Available for remote work
        </Link>
        <FoldText
          as={motion.h1}
          text={`Hello, I'm ${USER.firstName}`}
          className="hero-fold-text mt-3 text-[clamp(1.75rem,5vw,2.875rem)] leading-tight font-semibold tracking-[-0.04em] text-foreground"
          duration={0.55}
          stagger={0.04}
          shimmer={!reduceMotion}
          shimmerColor="var(--foreground)"
          shimmerHighlightColor="var(--muted-foreground)"
        />
        <div
          className="mt-2 flex items-center gap-2 text-lg font-medium tracking-tight sm:text-xl"
          onMouseEnter={() => setIsPlaying(false)}
          onMouseLeave={() => setIsPlaying(true)}
        >
          <CodeXmlIcon className="size-5 text-link" />
          <span>
            {USER.heroRoles.length > 0 && !reduceMotion ? (
              <>
                <TextFlip
                  as={motion.span}
                  interval={2}
                  play={isPlaying}
                  onIndexChange={setRoleIndex}
                  transition={flipTransition}
                  variants={flipVariants}
                >
                  {USER.heroRoles.map((role) => (
                    <span key={role.prefix}>{role.prefix}</span>
                  ))}
                </TextFlip>{" "}
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span
                    key={USER.heroRoles[roleIndex]?.suffix}
                    className="inline-block"
                    layout="position"
                    initial="initial"
                    animate="animate"
                    exit="exit"
                    variants={flipVariants}
                    transition={{
                      ...flipTransition,
                      layout: { type: "spring", stiffness: 350, damping: 35 },
                    }}
                  >
                    {USER.heroRoles[roleIndex]?.suffix}
                  </motion.span>
                </AnimatePresence>
              </>
            ) : (
              USER.jobTitle
            )}
          </span>
        </div>
      </div>
      {USER.heroTagline.map((paragraph) => (
        <p
          key={paragraph}
          className="max-w-prose text-pretty text-[15px] leading-relaxed text-foreground/80"
        >
          {paragraph}
        </p>
      ))}
      <div className="flex flex-wrap gap-2 sm:gap-3">
        <Button
          asChild
          variant="secondary"
          size="lg"
          className="h-11 grow bg-primary px-3 text-primary-foreground hover:bg-primary/90 sm:grow-0 sm:px-4"
        >
          <Link href="/contact">Contact me</Link>
        </Button>
        <Button
          asChild
          variant="outline"
          size="lg"
          className="h-11 grow has-[>svg]:px-2 sm:grow-0 sm:has-[>svg]:px-4"
        >
          <Link href="/experience">
            <BriefcaseBusinessIcon />
            Experience
          </Link>
        </Button>
      </div>
      <div className="grid gap-3 border-t border-dashed border-edge pt-4 text-sm [&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:text-muted-foreground sm:grid-cols-2 md:grid-cols-1 lg:grid-cols-2">
        <div className="flex items-center gap-2 sm:col-span-2 md:col-span-1 lg:col-span-2">
          <MapPinIcon />
          {USER.address}
        </div>
        <div className="flex items-center gap-2">
          <LightbulbIcon />
          <span>
            Founder{" "}
            <a
              href="https://holy-grail-eta.vercel.app"
              target="_blank"
              rel="noopener noreferrer"
              className="link-underline"
            >
              @Holy Grail
            </a>
          </span>
        </div>
        <a
          href="tel:+639623941624"
          className="flex items-center gap-2 hover:text-link"
        >
          <PhoneIcon />
          +63 962 394 1624
        </a>
        <a
          href={USER.website}
          className="flex items-center gap-2 hover:text-link"
        >
          <GlobeIcon />
          {USER.website.replace(/^https?:\/\//, "")}
        </a>
        <Link href="/about" className="flex items-center gap-2 hover:text-link">
          <UserIcon />
          <span className="link-underline">About {USER.firstName}</span>
          <span className="text-muted-foreground">({USER.pronouns})</span>
        </Link>
      </div>
    </div>
  );
}

export default function HeroSection() {
  return (
    <Section gridId="hero" id="hero">
      <BrowserWrapper>
        <div className="grid bg-background md:grid-cols-[42%_1fr] lg:grid-cols-[44%_1fr]">
          <div className="relative aspect-[16/10] max-h-80 w-full md:aspect-auto md:h-full md:max-h-none">
            <ImageWithLoader
              src="/images/profile.webp"
              alt="Portrait of Alistair Ybañez"
              fill
              priority
              fetchPriority="high"
              className="object-cover object-top bg-muted"
              sizes="(min-width: 1024px) 420px, (min-width: 768px) 42vw, 100vw"
            />
          </div>
          <HeroContent />
        </div>
      </BrowserWrapper>
    </Section>
  );
}
