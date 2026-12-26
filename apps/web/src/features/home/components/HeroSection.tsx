"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useTheme } from "next-themes";
import type { Transition, Variants } from "motion/react";
import { Button } from "@drakaniia/ui/button";
import Section from "@/components/layout/main/Section";
import { cn } from "@/lib/utils";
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
  UserIcon,
} from "lucide-react";

/* â”€â”€â”€ Text-flip transition tuning â”€â”€â”€ */

// Polished flip for the hero role rotation: words enter with a strong
// deceleration curve (easeOutQuint) and a soft blur, then leave with a gentle
// ease-in. Tuned values â€” adjust freely.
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

/* â”€â”€â”€ Info item primitives â”€â”€â”€ */

function IntroItem({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      className={cn("flex items-center gap-3 font-mono text-sm", className)}
      {...props}
    />
  );
}

function IntroItemIcon({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "flex size-6 shrink-0 items-center justify-center",
        "rounded-md border border-muted-foreground/15 bg-muted",
        "ring-1 ring-border/50 ring-offset-1 ring-offset-background dark:ring-line",
        "[&_svg]:pointer-events-none [&_svg]:text-muted-foreground",
        className,
      )}
      {...props}
    />
  );
}

function IntroItemContent({ className, ...props }: React.ComponentProps<"p">) {
  return <p className={cn("text-balance", className)} {...props} />;
}

/* â”€â”€â”€ Hero content â”€â”€â”€ */

function HeroContent() {
  const [isPlaying, setIsPlaying] = useState(true);
  const [roleIndex, setRoleIndex] = useState(0);
  const { resolvedTheme } = useTheme();
  const isHydrated = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
  const isDark = isHydrated && resolvedTheme === "dark";

  // Pause the role flip while the browser tab is hidden.
  useEffect(() => {
    const handleVisibilityChange = () => setIsPlaying(!document.hidden);
    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () =>
      document.removeEventListener("visibilitychange", handleVisibilityChange);
  }, []);

  return (
    <div className="mx-auto grid w-full max-w-2xl grid-cols-1 divide-y divide-dashed divide-black/10 dark:divide-white/10">
      <FoldText
        key={isDark ? "dark" : "light"}
        as={motion.h1}
        text={`Hello, I'm ${USER.firstName}`}
        className="text-foreground px-4 py-2 text-[32px] font-semibold tracking-tight sm:text-[40px] sm:text-left"
        duration={0.55}
        stagger={0.04}
        shimmer
        shimmerColor={isDark ? "var(--muted-foreground)" : "var(--foreground)"}
        shimmerHighlightColor={
          isDark ? "var(--foreground)" : "var(--muted-foreground)"
        }
      />

      {(USER.heroTagline.length > 0 ? USER.heroTagline : [USER.bio]).map(
        (paragraph, index) => (
          <motion.p
            key={paragraph}
            className="text-foreground/80 px-4 text-[14px] text-left py-3 leading-relaxed text-pretty"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.35,
              delay: 0.1 + index * 0.1,
              ease: [0.22, 1, 0.36, 1],
            }}
          >
            {paragraph}
          </motion.p>
        ),
      )}

      {/* Overview info grid */}
      <div className="px-4 py-4 grid gap-y-3">
        <IntroItem
          onMouseEnter={() => setIsPlaying(false)}
          onMouseLeave={() => setIsPlaying(true)}
        >
          <IntroItemIcon>
            <CodeXmlIcon className="size-4" />
          </IntroItemIcon>
          <IntroItemContent>
            {USER.heroRoles.length > 0 ? (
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
                      // Glide to its new position when the prefix width changes
                      // (AI â†’ Design â†’ Software â†’ Full Stack) instead of snapping.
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
          </IntroItemContent>
        </IntroItem>

        <IntroItem>
          <IntroItemIcon>
            <LightbulbIcon className="size-4" />
          </IntroItemIcon>
          <IntroItemContent>
            Founder{" "}
            <Link
              href="https://holy-grail-eta.vercel.app"
              target="_blank"
              rel="noopener noreferrer"
              className="text-muted-foreground underline underline-offset-4 hover:text-foreground"
            >
              @Holy Grail
            </Link>
          </IntroItemContent>
        </IntroItem>

        <IntroItem>
          <IntroItemIcon>
            <MapPinIcon className="size-4" />
          </IntroItemIcon>
          <IntroItemContent>{USER.address}</IntroItemContent>
        </IntroItem>

        <IntroItem>
          <IntroItemIcon>
            <PhoneIcon className="size-4" />
          </IntroItemIcon>
          <IntroItemContent>+63 962 394 1624</IntroItemContent>
        </IntroItem>

        <IntroItem>
          <IntroItemIcon>
            <GlobeIcon className="size-4" />
          </IntroItemIcon>
          <IntroItemContent>
            {USER.website.replace(/^https?:\/\//, "")}
          </IntroItemContent>
        </IntroItem>

        <IntroItem>
          <IntroItemIcon>
            <UserIcon className="size-4" />
          </IntroItemIcon>
          <IntroItemContent>{USER.pronouns}</IntroItemContent>
        </IntroItem>
      </div>

      <div className="px-4 py-4 text-left">
        <Button asChild variant="default" size="lg" className="w-full sm:w-fit">
          <Link href="/about" className="text-[15px] font-semibold">
            See more about Alistair
          </Link>
        </Button>
      </div>
    </div>
  );
}

export default function HeroSection() {
  return (
    <Section gridId="hero" id="hero">
      <BrowserWrapper>
        <div className="flex flex-col lg:grid lg:grid-cols-2 lg:gap-x-6 bg-background">
          {/* Image Section */}
          <div className="w-full lg:col-span-1">
            <div className="relative aspect-4/3 w-full lg:aspect-auto lg:h-full">
              <ImageWithLoader
                src="/images/profile.webp"
                alt="Professional headshot of Alistair, an AI Engineer & Design Engineer based in Bislig City, Surigao del Sur"
                fill
                priority
                fetchPriority="high"
                className="object-cover object-top lg:object-top-left bg-[#E5E7EB] dark:bg-background"
                sizes="(min-width: 1024px) 50vw, 100vw"
              />
            </div>
          </div>
          {/* Content Section */}
          <div className="relative lg:col-span-1 lg:flex lg:items-center lg:border-l lg:border-dashed lg:border-black/10 dark:border-white/10">
            <HeroContent />
          </div>
        </div>
      </BrowserWrapper>
    </Section>
  );
}
