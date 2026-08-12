import path from "path";

import { companyMdxToLLMText } from "@/lib/content/company-llm";
import { educationSource } from "@/features/education/data/educationSource";

/**
 * Returns the education page content (education.mdx) as plain text for the
 * LLM-facing endpoints (/education.md and /llms-full.txt), sourced directly
 * from the MDX file the /education page renders.
 */
export async function getEducationLLMText(
  headingLevel?: string,
): Promise<string> {
  const page = educationSource.getPage(["education"]);
  if (!page) return "";

  const pageWithFile = page as typeof page & { file?: { path?: string } };
  const filePath = pageWithFile.file?.path
    ? path.join(
        process.cwd(),
        "src/features/education/content",
        pageWithFile.file.path,
      )
    : path.join(process.cwd(), "src/features/education/content/education.mdx");

  return companyMdxToLLMText(filePath, "education", headingLevel);
}
