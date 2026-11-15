"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { NextProvider } from "fumadocs-core/framework/next";
import { ThemeProvider, useTheme } from "next-themes";
import { useState } from "react";
import { ReactLenis } from "lenis/react";
import "lenis/dist/lenis.css";
import { Toaster } from "@drakaniia/ui/sonner";
import { TooltipProvider } from "@drakaniia/ui/tooltip";
import { NuqsAdapter } from "nuqs/adapters/next/app";

// The library Toaster is theme-agnostic; feed it next-themes' current theme.
function ThemedToaster() {
  const { theme = "system" } = useTheme();
  return <Toaster theme={theme as "light" | "dark" | "system"} />;
}

export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(() => new QueryClient());

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider
        enableSystem
        disableTransitionOnChange
        enableColorScheme
        storageKey="theme"
        defaultTheme="system"
        attribute="class"
      >
        <ReactLenis root options={{ lerp: 0.1 }}>
          <NextProvider>
            <NuqsAdapter>
              <TooltipProvider>{children}</TooltipProvider>
            </NuqsAdapter>
          </NextProvider>
        </ReactLenis>
        <ThemedToaster />
        {/* Vercel Analytics & Speed Insights are only wired up on Vercel
            deployments. On local and CI builds the /_vercel/* routes don't
            exist, so rendering them would log 404 + MIME errors (and fail
            the best-practices audit). NEXT_PUBLIC_VERCEL_URL is only set by
            Vercel, so this is a reliable build-time gate. */}
        {process.env.NODE_ENV === "production" &&
        process.env.NEXT_PUBLIC_VERCEL_URL ? (
          <>
            <Analytics />
            <SpeedInsights />
          </>
        ) : null}
      </ThemeProvider>
    </QueryClientProvider>
  );
}
