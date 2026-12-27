import fs from "fs";
import path from "path";

import { getProjects } from "@/features/projects/data/projectSource";
import { buildCvData, type CvData } from "./cv-data";

/**
 * Builds live CV data directly from the portfolio's MDX sources and config.
 * Uses static path literals so Next.js/Turbopack traces the MDX files on deploy.
 */
export function getCvData(): CvData {
  const experiencePath = path.join(
    process.cwd(),
    "src/features/experience/content/experience.mdx",
  );
  const educationPath = path.join(
    process.cwd(),
    "src/features/education/content/education.mdx",
  );

  const experienceMdx = fs.readFileSync(experiencePath, "utf-8");
  const educationMdx = fs.readFileSync(educationPath, "utf-8");
  const projects = getProjects();

  return buildCvData({
    projects,
    experienceMdx,
    educationMdx,
  });
}
