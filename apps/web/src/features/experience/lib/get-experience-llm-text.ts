import { sourceMdxToLLMText } from "@/lib/content/company-llm";
import { experienceSource } from "@/features/experience/data/experienceSource";

/**
 * Returns the experience page content (experience.mdx) as plain text for the
 * LLM-facing endpoints (/experience.md and /llms-full.txt), sourced directly
 * from the MDX file the /experience page renders.
 */
export async function getExperienceLLMText(
  headingLevel?: string,
): Promise<string> {
  return sourceMdxToLLMText(
    experienceSource.getPage(["experience"]),
    "src/features/experience/content",
    "experience.mdx",
    "experience",
    headingLevel,
  );
}
