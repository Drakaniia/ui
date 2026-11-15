import { Button } from "@drakaniia/ui/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@drakaniia/ui/card";
import Link from "next/link";
import { source } from "@/lib/source";

export default function HomePage() {
  const components = source.getPages().filter((p) => p.slugs[0] === "components");
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-16 px-6 py-20">
      <section className="flex flex-col items-start gap-6">
        <h1 className="text-4xl font-semibold tracking-tight md:text-5xl">Dashed technical components for React.</h1>
        <p className="max-w-2xl text-lg text-fd-muted-foreground">
          Accessible React 19 primitives for Tailwind v4, using shadcn token names. Install them from npm, or copy
          the source with the CLI.
        </p>
        <div className="flex gap-2">
          <Button asChild size="lg">
            <Link href="/docs/installation">Get started</Link>
          </Button>
          <Button asChild size="lg" variant="ghost">
            <Link href="/docs/components/button">Browse components</Link>
          </Button>
        </div>
        <div className="grid w-full gap-2 font-mono text-sm md:grid-cols-2">
          <code className="rounded-md border border-dashed border-edge px-4 py-3">npm i @drakaniia/ui</code>
          <code className="rounded-md border border-dashed border-edge px-4 py-3">npx @drakaniia/cli add button</code>
        </div>
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="text-xl font-semibold">{components.length} components</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {components.map((page) => (
            <Link key={page.url} href={page.url}>
              <Card className="h-full transition-colors hover:bg-accent/50">
                <CardHeader>
                  <CardTitle>{page.data.title}</CardTitle>
                  <CardDescription>{page.data.description}</CardDescription>
                </CardHeader>
              </Card>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
