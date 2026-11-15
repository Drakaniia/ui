import { notFound } from "next/navigation";
import { getLLMText, source } from "@/lib/source";

export const revalidate = false;

// Served at /docs/<page>.md through the rewrite in next.config.mjs.
export async function GET(_req: Request, { params }: RouteContext<"/llms.mdx/docs/[[...slug]]">) {
  const page = source.getPage((await params).slug);
  if (!page) notFound();
  return new Response(await getLLMText(page), { headers: { "Content-Type": "text/markdown; charset=utf-8" } });
}

export function generateStaticParams() {
  return source.generateParams();
}
