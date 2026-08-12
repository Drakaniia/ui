import path from "path";

import { companyMdxToLLMText } from "@/lib/content/company-llm";
import { experienceSource } from "@/features/experience/data/experienceSource";

/**
 * Returns the experience page content (experience.mdx) as plain text for the
 * LLM-facing endpoints (/experience.md and /llms-full.txt), sourced directly
 * from the MDX file the /experience page renders.
 */
export async function getExperienceLLMText(
  headingLevel?: string,
): Promise<string> {
  const page = experienceSource.getPage(["experience"]);
  if (!page) return "";

  const pageWithFile = page as typeof page & { file?: { path?: string } };
  const filePath = pageWithFile.file?.path
    ? path.join(
        process.cwd(),
        "src/features/experience/content",
        pageWithFile.file.path,
      )
    : path.join(
        process.cwd(),
        "src/features/experience/content/experience.mdx",
      );

  return companyMdxToLLMText(filePath, "experience", headingLevel);
}
