import fs from "fs";

import { formatDate } from "@/lib/utils";

export type CompanyPosition = {
  title: string;
  companyName: string;
  period: string;
  employmentType: string;
  skills: string[];
  description: string;
};

const getProp = (props: string, name: string): string =>
  new RegExp(`${name}="([^"]*)"`).exec(props)?.[1] ?? "";

/**
 * Parses the structured <CompanyMain /> + <PositionMain /> components out of a
 * raw MDX page (used by /experience and /education). The pages render these
 * components; this extracts the same data as plain text for the LLM endpoints
 * so there is a single source of truth (the MDX file itself).
 */
export function parseCompanyPositions(mdx: string): CompanyPosition[] {
  const positions: CompanyPosition[] = [];

  // Each entry block starts with a <CompanyMain ... /> component
  const blocks = mdx.split(/<CompanyMain\b/).slice(1);

  for (const block of blocks) {
    const companyName = getProp(block, "companyName") || "Unknown";
    const positionProps = /<PositionMain\b([\s\S]*?)\/>/.exec(block)?.[1];
    if (!positionProps) continue;

    const title = getProp(positionProps, "title");
    const fromDate = getProp(positionProps, "fromDate");
    const toDate = getProp(positionProps, "toDate");
    const employmentType = getProp(positionProps, "employmentType");
    const employmentPeriod = getProp(positionProps, "employmentPeriod");

    const skillsRaw =
      /skills=\{\[([\s\S]*?)\]\}/.exec(positionProps)?.[1] ?? "";
    const skills = [...skillsRaw.matchAll(/"([^"]*)"/g)].map((m) => m[1] ?? "");

    // Greedy match so inline code (backticks) inside the description doesn't
    // truncate it — description is the last prop before `/>`.
    const description =
      /description=\{\`([\s\S]*)\`\}/.exec(positionProps)?.[1]?.trim() ??
      getProp(positionProps, "description");

    // formatDate parses date-only strings as local time, avoiding UTC shifts
    const period =
      fromDate && toDate
        ? `${formatDate(fromDate, "MMM, yyyy")} - ${formatDate(
            toDate,
            "MMM, yyyy",
          )}`
        : employmentPeriod || "";

    positions.push({
      title,
      companyName,
      period,
      employmentType,
      skills,
      description,
    });
  }

  return positions;
}

/**
 * Formats parsed positions as readable markdown for the LLM endpoints.
 * @param headingLevel - Entry heading level: "##" for the standalone
 *  .md endpoints (whose section header is "#"), "###" for llms-full.txt
 *  (whose section headers are "##") so entries nest under their section.
 */
export function formatCompanyPositions(
  positions: CompanyPosition[],
  headingLevel = "##",
): string {
  return positions
    .map(
      ({ title, companyName, period, employmentType, skills, description }) =>
        [
          `${headingLevel} ${title} | ${companyName}`,
          period ? `Duration: ${period}` : "",
          employmentType ? `Type: ${employmentType}` : "",
          skills.length ? `Skills: ${skills.join(", ")}` : "",
          description,
        ]
          .filter(Boolean)
          .join("\n\n"),
    )
    .join("\n\n");
}

/** Safety net: raw text with frontmatter and JSX stripped. */
export function stripJsxFallback(raw: string): string {
  return raw
    .replace(/^---[\s\S]*?---\s*/, "")
    .replace(/<[^>]+>/g, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

/**
 * Reads a CompanyMain/PositionMain-based MDX file and returns it as plain
 * text for the LLM endpoints. Callers resolve the file path with static
 * literals (keeping Turbopack's filesystem tracing scoped), then this reads
 * and parses it so the LLM text always reflects exactly what is displayed.
 */
export function companyMdxToLLMText(
  filePath: string,
  label: string,
  headingLevel?: string,
): string {
  const raw = fs.readFileSync(filePath, "utf-8");
  const positions = parseCompanyPositions(raw);

  if (positions.length === 0) {
    // Safety net: if the MDX structure changes and parsing fails, surface a
    // warning and fall back to the raw text with JSX stripped rather than
    // silently emitting an empty section.
    console.warn(
      `[${label}-llm] Could not parse positions; falling back to raw text.`,
    );
    return stripJsxFallback(raw);
  }

  return formatCompanyPositions(positions, headingLevel);
}
