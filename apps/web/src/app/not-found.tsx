import { Button } from "@drakaniia/ui/button";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Page Not Found",
  description:
    "The page you are looking for does not exist. Return to the homepage to explore Alistair's portfolio.",
  robots: {
    index: false,
    follow: true,
  },
};

export default function NotFound() {
  return (
    <div className="flex min-h-[60svh] flex-col items-center justify-center px-5 py-16">
      <div className="w-full max-w-md text-center text-pretty">
        <h1 className="mb-3 font-mono text-6xl font-semibold tracking-tight text-link">
          404
        </h1>
        <h2 className="mb-3 text-2xl font-semibold tracking-tight">
          Page not found
        </h2>
        <p className="mb-6 text-muted-foreground">
          Sorry, we couldn&apos;t find the page you&apos;re looking for.
        </p>
        <Button
          asChild
          size="lg"
          variant="secondary"
          className="h-11 bg-primary text-primary-foreground hover:bg-primary/90"
        >
          <Link href="/">Return home</Link>
        </Button>
      </div>
    </div>
  );
}
