"use client";

import { ShieldCheckIcon } from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";
import Script from "next/script";
import { useSyncExternalStore } from "react";

import { Button } from "@/components/ui/button";
import {
  GA_MEASUREMENT_ID,
  getConsentStatus,
  setConsentStatus,
  subscribeConsent,
} from "@/features/privacy/lib/consent";

/**
 * Consent-gated analytics wrapper.
 *
 * - Renders the cookie banner until the visitor makes a choice.
 * - Only mounts the Google Analytics scripts after explicit opt-in.
 * - Always renders the site content. The banner is rendered *after* the
 *   content so it comes last in tab order and never steals focus from
 *   the main navigation.
 */
export default function ConsentManager({
  children,
}: {
  children: React.ReactNode;
}) {
  const consent = useSyncExternalStore(
    subscribeConsent,
    getConsentStatus,
    () => null,
  );

  return (
    <>
      {consent === "granted" && <AnalyticsScripts />}
      {children}
      {consent === null && (
        <ConsentBanner
          onAccept={() => setConsentStatus("granted")}
          onDecline={() => setConsentStatus("denied")}
        />
      )}
    </>
  );
}

/** Google Analytics snippets — mounted only after explicit opt-in. */
function AnalyticsScripts() {
  return (
    <>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`}
        strategy="afterInteractive"
      />
      <Script id="google-analytics" strategy="afterInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('js', new Date());
          gtag('config', '${GA_MEASUREMENT_ID}');
        `}
      </Script>
    </>
  );
}

/** Non-modal cookie banner shown until the visitor accepts or declines. */
function ConsentBanner({
  onAccept,
  onDecline,
}: {
  onAccept: () => void;
  onDecline: () => void;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
      role="region"
      aria-label="Cookie consent banner"
      className="fixed inset-x-0 bottom-4 z-50 flex justify-center px-4"
    >
      <div className="flex w-full max-w-2xl flex-col gap-4 rounded-xl border border-edge bg-background/95 p-4 shadow-popover backdrop-blur-sm sm:flex-row sm:items-center">
        <div className="flex flex-1 items-start gap-3">
          <ShieldCheckIcon
            className="mt-0.5 size-5 shrink-0 text-muted-foreground"
            aria-hidden="true"
          />
          <div className="space-y-1 text-sm leading-relaxed">
            <p className="text-foreground">
              We use cookies to analyze site traffic and improve your
              experience.
            </p>
            <Link
              href="/privacy"
              className="text-muted-foreground underline decoration-muted-foreground/40 underline-offset-4 transition-colors hover:text-foreground hover:decoration-foreground"
            >
              Learn more about how your data is handled
            </Link>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <Button variant="ghost" onClick={onDecline}>
            Decline
          </Button>
          <Button variant="default" onClick={onAccept}>
            Accept
          </Button>
        </div>
      </div>
    </motion.div>
  );
}
