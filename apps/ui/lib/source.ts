import { readFileSync } from "node:fs";
import { join } from "node:path";
import { docs } from "collections/server";
import { loader } from "fumadocs-core/source";

export const source = loader({
  baseUrl: "/docs",
  source: docs.toFumadocsSource(),
});

type Page = (typeof source)["$inferPage"];

// Demo files are the source of truth for every component preview.
export const demoSource = (name: string) =>
  readFileSync(join(process.cwd(), "demos", `${name}.tsx`), "utf8");

export async function getLLMText(page: Page) {
  const [section, name] = page.slugs;
  const demo = section === "components" && name ? `\n\n\`\`\`tsx\n${demoSource(name)}\`\`\`` : "";
  return `# ${page.data.title} (${page.url})\n\n${page.data.description ?? ""}\n\n${await page.data.getText("processed")}${demo}`;
}
