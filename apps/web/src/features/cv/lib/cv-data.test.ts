import { describe, expect, test } from "bun:test";
import {
  buildCvData,
  formatCvDateRange,
  selectCvProjects,
  toRenderCvDate,
  type CvProjectInput,
} from "./cv-data";
import { toRenderCvYaml } from "./to-rendercv-yaml";

describe("toRenderCvDate", () => {
  test("normalizes slash, ISO, and present formats", () => {
    expect(toRenderCvDate("12/05/2026")).toBe("2026-12");
    expect(toRenderCvDate("03/2025")).toBe("2025-03");
    expect(toRenderCvDate("2025-07-01")).toBe("2025-07");
    expect(toRenderCvDate("Present")).toBe("present");
    expect(toRenderCvDate("TBD")).toBeUndefined();
  });

  test("formats date ranges cleanly and collapses identical start/end", () => {
    expect(
      formatCvDateRange({ startDate: "2025-07", endDate: "present" }),
    ).toBe("July 2025 – present");
    expect(
      formatCvDateRange({ startDate: "2026-08", endDate: "2026-08" }),
    ).toBe("Aug 2026");
  });
});

describe("selectCvProjects", () => {
  const sample: CvProjectInput[] = [
    {
      slug: "low",
      title: "Low",
      description: "d",
      weight: 2,
      showOnPortfolio: true,
    },
    {
      slug: "high",
      title: "High",
      description: "d",
      weight: 10,
      showOnPortfolio: true,
    },
    {
      slug: "pinned",
      title: "Pinned",
      description: "d",
      weight: 1,
      showOnCv: true,
      showOnPortfolio: false,
    },
    {
      slug: "excluded",
      title: "Excluded",
      description: "d",
      weight: 99,
      showOnCv: false,
      showOnPortfolio: true,
    },
    {
      slug: "hidden",
      title: "Hidden",
      description: "d",
      weight: 50,
      showOnPortfolio: false,
    },
  ];

  test("includes all non-excluded projects by default and respects showOnCv overrides", () => {
    const selected = selectCvProjects(sample);
    expect(selected.map((p) => p.slug)).toEqual(["pinned", "high", "low"]);
    expect(selectCvProjects(sample, 2).map((p) => p.slug)).toEqual([
      "pinned",
      "high",
    ]);
  });
});

describe("buildCvData & toRenderCvYaml", () => {
  const experienceMdx = `
<CompanyMain companyName="BukSU SBO" companyLocation="Malaybalay City, Bukidnon" />
<PositionMain
  title="System Administrator"
  fromDate="2025-07-01"
  toDate="present"
  employmentType="Officer"
  skills={["System Administration"]}
  description={\`Summary line.

- Bullet one.\`}
/>
<PositionMain
  title="Technical Officer"
  fromDate="2025-07-01"
  toDate="present"
  employmentType="Officer"
  skills={["OBS"]}
  description={\`- Bullet two.\`}
/>`;

  const educationMdx = `
<CompanyMain companyName="Cisco Networking Academy" companyWebsite="https://credly.com/badge" companyLocation="Malaybalay City" />
<PositionMain
  title="CCNA: Introduction to Networks"
  issuedDate="2026-05-07"
  totalHours={70}
  employmentType="Certification"
  skills={["Switching"]}
  description={\`Intro course.

- Completed 54 labs.\`}
/>
<CompanyMain companyName="Bukidnon State University" companyLocation="Malaybalay City" />
<PositionMain
  title="Bachelor of Science in Information Technology"
  fromDate="2024-08-01"
  toDate="present"
  employmentType="Student"
  skills={[]}
  description={\`- Third year BSIT student.\`}
/>`;

  test("assembles dual SBO roles, splits certifications from education, and outputs RenderCV YAML", () => {
    const cv = buildCvData({
      projects: [
        {
          slug: "spotibai",
          title: "Spotibai",
          description: "Ad-free YouTube Music player.",
          fromDate: "12/05/2026",
          toDate: "Present",
          websiteUrl: "https://drakaniia.github.io/Spotibai/",
          techStacks: ["Tauri", "SvelteKit", "Rust"],
          weight: 12,
          showOnPortfolio: true,
        },
      ],
      experienceMdx,
      educationMdx,
    });

    expect(cv.education).toHaveLength(1);
    expect(cv.education[0]!.degree).toBe("BS");
    expect(cv.certifications).toHaveLength(1);
    expect(cv.certifications[0]!.date).toBe("2026-05");
    // 2 from MDX + 2 extra hackathons/competitions
    expect(cv.experience.length).toBeGreaterThanOrEqual(4);
    expect(cv.projects[0]!.name).toBe("Spotibai");
    expect(cv.skills.length).toBeGreaterThan(0);

    const yaml = toRenderCvYaml(cv);
    expect(yaml).toContain("theme: classic");
    expect(yaml).toContain("System Administrator");
    expect(yaml).toContain("Technical Officer");
    expect(yaml).toContain("CCNA: Introduction to Networks");
    expect(yaml).toContain("[Spotibai](https://drakaniia.github.io/Spotibai/)");
  });
});
