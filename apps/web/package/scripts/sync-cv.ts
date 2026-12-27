import fs from "fs";
import path from "path";
import { spawnSync } from "child_process";

import { buildCvData, type CvProjectInput } from "@/features/cv/lib/cv-data";
import { toRenderCvYaml } from "@/features/cv/lib/to-rendercv-yaml";
import { CV_PDF_DOWNLOAD_NAME } from "@/features/cv/config/cv-extras";

const WEB_ROOT = path.resolve(import.meta.dir, "../..");
const PROJECTS_DIR = path.join(WEB_ROOT, "src/features/projects/content");
const EXPERIENCE_PATH = path.join(
  WEB_ROOT,
  "src/features/experience/content/experience.mdx",
);
const EDUCATION_PATH = path.join(
  WEB_ROOT,
  "src/features/education/content/education.mdx",
);
const CV_DIR = path.join(WEB_ROOT, "cv");
const CV_YAML_PATH = path.join(CV_DIR, "Qwenzy_CV.yaml");
const PUBLIC_CV_DIR = path.join(WEB_ROOT, "public/cv");
const PUBLIC_PDF_PATH = path.join(PUBLIC_CV_DIR, CV_PDF_DOWNLOAD_NAME);

function readProjectsFromDisk(): CvProjectInput[] {
  const files = fs
    .readdirSync(PROJECTS_DIR)
    .filter((f) => f.endsWith(".mdx") || f.endsWith(".md"));

  const projects: CvProjectInput[] = [];
  for (const file of files) {
    const raw = fs.readFileSync(path.join(PROJECTS_DIR, file), "utf-8");
    const match = /^---\r?\n([\s\S]*?)\r?\n---/.exec(raw);
    if (!match?.[1]) continue;

    const data = Bun.YAML.parse(match[1]) as Record<string, unknown>;
    if (!data || typeof data.title !== "string") continue;

    projects.push({
      slug: file.replace(/\.mdx?$/, ""),
      title: data.title,
      description: typeof data.description === "string" ? data.description : "",
      fromDate:
        typeof data.fromDate === "string" || typeof data.fromDate === "number"
          ? data.fromDate
          : undefined,
      toDate:
        typeof data.toDate === "string" || typeof data.toDate === "number"
          ? data.toDate
          : undefined,
      websiteUrl:
        typeof data.websiteUrl === "string" ? data.websiteUrl : undefined,
      githubUrl:
        typeof data.githubUrl === "string" ? data.githubUrl : undefined,
      techStacks: Array.isArray(data.techStacks)
        ? data.techStacks.filter((s): s is string => typeof s === "string")
        : [],
      featured: Boolean(data.featured),
      showOnPortfolio:
        typeof data.showOnPortfolio === "boolean" ? data.showOnPortfolio : true,
      showOnCv: typeof data.showOnCv === "boolean" ? data.showOnCv : undefined,
      weight: typeof data.weight === "number" ? data.weight : 0,
    });
  }

  return projects;
}

function main() {
  const yamlOnly = process.argv.includes("--yaml-only");
  const experienceMdx = fs.readFileSync(EXPERIENCE_PATH, "utf-8");
  const educationMdx = fs.readFileSync(EDUCATION_PATH, "utf-8");
  const projects = readProjectsFromDisk();

  const cv = buildCvData({ projects, experienceMdx, educationMdx });
  const yaml = toRenderCvYaml(cv);

  fs.mkdirSync(CV_DIR, { recursive: true });
  fs.mkdirSync(PUBLIC_CV_DIR, { recursive: true });
  fs.writeFileSync(CV_YAML_PATH, yaml, "utf-8");

  console.log(
    `[cv:sync] Wrote ${path.relative(WEB_ROOT, CV_YAML_PATH)} (${cv.projects.length} projects, ${cv.experience.length} experience, ${cv.certifications.length} certifications)`,
  );

  if (yamlOnly) return;

  const renderArgs = [
    "render",
    CV_YAML_PATH,
    "--pdf-path",
    `../public/cv/${CV_PDF_DOWNLOAD_NAME}`,
    "--dont-generate-markdown",
    "--dont-generate-html",
    "--dont-generate-png",
  ];

  // Try `uvx` first when available (hermetic, avoids broken global Python shims),
  // falling back to a direct `rendercv` binary on PATH.
  const runners: Array<{ cmd: string; args: string[] }> = [
    {
      cmd: "uvx",
      args: ["--from", "rendercv[full]", "rendercv", ...renderArgs],
    },
    { cmd: "rendercv", args: renderArgs },
  ];

  let rendered = false;
  for (const runner of runners) {
    const result = spawnSync(runner.cmd, runner.args, {
      cwd: WEB_ROOT,
      stdio: "inherit",
    });
    if (!result.error && result.status === 0) {
      rendered = true;
      break;
    }
  }

  // Clean up intermediate Typst output folder left by RenderCV.
  fs.rmSync(path.join(CV_DIR, "rendercv_output"), {
    recursive: true,
    force: true,
  });

  if (!rendered || !fs.existsSync(PUBLIC_PDF_PATH)) {
    console.error(
      '[cv:sync] Failed to render PDF. Install uv (https://docs.astral.sh/uv/) or run: pip install "rendercv[full]"',
    );
    process.exit(1);
  }

  console.log(`[cv:sync] Rendered ${path.relative(WEB_ROOT, PUBLIC_PDF_PATH)}`);
}

main();
