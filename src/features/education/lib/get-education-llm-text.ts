import { sourceMdxToLLMText } from "@/lib/content/company-llm";
import { educationSource } from "@/features/education/data/educationSource";

/**
 * Returns the education page content (education.mdx) as plain text for the
 * LLM-facing endpoints (/education.md and /llms-full.txt), sourced directly
 * from the MDX file the /education page renders.
 */
export async function getEducationLLMText(
  headingLevel?: string,
): Promise<string> {
  return sourceMdxToLLMText(
    educationSource.getPage(["education"]),
    "src/features/education/content",
    "education.mdx",
    "education",
    headingLevel,
  );
}
