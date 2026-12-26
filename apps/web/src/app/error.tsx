"use client";

import { Button } from "@drakaniia/ui/button";
import { trackEvent, captureException } from "@/lib/utils";
import { useEffect } from "react";

interface ErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

/**
 * Global error boundary for the application
 * Catches and displays errors in a user-friendly way
 */
export default function Error({ error, reset }: ErrorProps) {
  useEffect(() => {
    // Track error with PostHog
    trackEvent({
      name: "application_error",
      properties: {
        error_message: error.message,
        error_digest: error.digest || null,
      },
    });

    // Capture exception for PostHog error tracking
    captureException(error, { context: "error-boundary" });
  }, [error]);

  return (
    <div className="flex min-h-[60svh] flex-col items-center justify-center px-5 py-16">
      <div className="w-full max-w-md text-center text-pretty">
        <h1 className="mb-3 text-2xl font-semibold tracking-tight">
          This page couldn’t load
        </h1>
        <p className="mb-6 text-muted-foreground">
          Try again or return to the homepage.
        </p>
        {process.env.NODE_ENV === "development" && (
          <details className="mb-6 rounded-lg border bg-muted p-4 text-left text-sm">
            <summary className="cursor-pointer font-semibold">
              Error Details (Development Only)
            </summary>
            <pre className="mt-2 overflow-auto whitespace-pre-wrap break-words text-xs">
              {error.message}
              {error.stack && `\n\n${error.stack}`}
            </pre>
          </details>
        )}
        <div className="flex flex-wrap justify-center gap-3 [&_button]:h-11">
          <Button
            onClick={() => {
              trackEvent({
                name: "error_retry_clicked",
                properties: {
                  error_message: error.message,
                },
              });
              reset();
            }}
            variant="default"
          >
            Try again
          </Button>
          <Button
            onClick={() => (window.location.href = "/")}
            variant="outline"
          >
            Go home
          </Button>
        </div>
      </div>
    </div>
  );
}
