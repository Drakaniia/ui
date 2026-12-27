import { describe, expect, test } from "bun:test";
import { formatCompanyPositions, parseCompanyPositions } from "./company-llm";

const certificationMdx = `<CompanyMain
  companyName="Cisco Networking Academy"
  companyWebsite="https://www.credly.com/badges/b9b52ce7-13b7-494e-afd1-0cf47a48680c"
  companyLogo="/images/education/ccna-introduction-to-networks-badge.png"
  companyLogoAlt="Cisco Networking Academy CCNA: Introduction to Networks badge"
  companyLocation="Malaybalay City, Bukidnon"
  country="PH"
/>
<PositionMain
  title="CCNA: Introduction to Networks"
  issuedDate="2026-05-07"
  instructor="Raul Lecaros"
  totalHours={70}
  employmentType="Certification"
  icon="GraduationCapIcon"
  skills={["Network Fundamentals", "Security Fundamentals", "Switching"]}
  description={\`The first in a three-course series to build your networking skills.

- Learned IP addressing and how physical and data-link protocols support Ethernet.
- Configured connectivity between switches, routers, and end devices.\`}
/>
`;

const degreeMdx = `<CompanyMain
  companyName="Bukidnon State University"
  companyWebsite="https://buksu.edu.ph"
  companyLogo="/images/experience/buksu-logo.png"
  companyLogoAlt="Bukidnon State University Logo"
  companyLocation="Malaybalay City, Bukidnon"
  country="PH"
/>
<PositionMain
  title="Bachelor of Science in Information Technology"
  fromDate="2024-08-01"
  toDate="present"
  employmentType="Student"
  icon="GraduationCapIcon"
  skills={[]}
  description={\`- Currently in my third year of a Bachelor of Science in Information Technology (BSIT).\`}
/>
`;

describe("parseCompanyPositions", () => {
  test("parses certification fields (issuedDate, instructor, totalHours, website)", () => {
    const positions = parseCompanyPositions(certificationMdx);

    expect(positions).toHaveLength(1);
    const [position] = positions;

    expect(position!.title).toBe("CCNA: Introduction to Networks");
    expect(position!.companyName).toBe("Cisco Networking Academy");
    expect(position!.companyWebsite).toBe(
      "https://www.credly.com/badges/b9b52ce7-13b7-494e-afd1-0cf47a48680c",
    );
    expect(position!.issuedDate).toBe("2026-05-07");
    expect(position!.instructor).toBe("Raul Lecaros");
    // totalHours is written as a JSX expression (totalHours={70}), not a string
    expect(position!.totalHours).toBe("70");
    expect(position!.employmentType).toBe("Certification");
    expect(position!.period).toBe("");
    expect(position!.skills).toEqual([
      "Network Fundamentals",
      "Security Fundamentals",
      "Switching",
    ]);
    expect(position!.description).toContain(
      "The first in a three-course series to build your networking skills.",
    );
  });

  test("parses a regular degree entry without certification fields", () => {
    const positions = parseCompanyPositions(degreeMdx);

    expect(positions).toHaveLength(1);
    const [position] = positions;

    expect(position!.title).toBe(
      "Bachelor of Science in Information Technology",
    );
    expect(position!.companyName).toBe("Bukidnon State University");
    expect(position!.issuedDate).toBeUndefined();
    expect(position!.instructor).toBeUndefined();
    expect(position!.totalHours).toBeUndefined();
    expect(position!.period).toBe("Aug, 2024 - Present");
    expect(position!.employmentType).toBe("Student");
  });

  test("parses multiple blocks in one document", () => {
    const positions = parseCompanyPositions(
      `${certificationMdx}\n\n${degreeMdx}`,
    );

    expect(positions).toHaveLength(2);
    expect(positions[0]!.title).toBe("CCNA: Introduction to Networks");
    expect(positions[1]!.title).toBe(
      "Bachelor of Science in Information Technology",
    );
  });

  test("ignores commented-out MDX draft blocks", () => {
    const draftMdx = `{/* Draft: not started yet
<CompanyMain companyName="Draft Org" />
<PositionMain
  title="Incoming Role"
  fromDate="TBD"
  toDate="present"
  employmentType="Incoming Officer"
  skills={[]}
  description={\`Draft description.\`}
/>
*/}

${degreeMdx}`;

    const positions = parseCompanyPositions(draftMdx);

    expect(positions).toHaveLength(1);
    expect(positions[0]!.companyName).toBe("Bukidnon State University");
  });

  test("parses multiple PositionMain entries under one CompanyMain block", () => {
    const multiRoleMdx = `<CompanyMain
  companyName="BukSU SBO"
  companyLocation="Malaybalay City, Bukidnon"
/>
<PositionMain
  title="System Administrator"
  fromDate="2025-07-01"
  toDate="present"
  employmentType="Officer"
  skills={["System Administration"]}
  description={\`- Manages systems.\`}
/>
<PositionMain
  title="Technical Officer"
  fromDate="2025-07-01"
  toDate="present"
  employmentType="Officer"
  skills={["OBS"]}
  description={\`- Runs live events.\`}
/>
`;

    const positions = parseCompanyPositions(multiRoleMdx);

    expect(positions).toHaveLength(2);
    expect(positions[0]!.title).toBe("System Administrator");
    expect(positions[1]!.title).toBe("Technical Officer");
    expect(positions[0]!.companyLocation).toBe("Malaybalay City, Bukidnon");
    expect(positions[1]!.companyName).toBe("BukSU SBO");
  });
});

describe("formatCompanyPositions", () => {
  test("formats certification fields in the markdown output", () => {
    const [position] = parseCompanyPositions(certificationMdx);

    const output = formatCompanyPositions([position!]);

    expect(output).toContain(
      "## CCNA: Introduction to Networks | Cisco Networking Academy",
    );
    expect(output).toContain("Issued: May 07, 2026");
    expect(output).toContain("Type: Certification");
    expect(output).toContain("Instructor: Raul Lecaros");
    expect(output).toContain("Total Hours: 70");
    expect(output).toContain(
      "Skills: Network Fundamentals, Security Fundamentals, Switching",
    );
    expect(output).toContain(
      "Verify: https://www.credly.com/badges/b9b52ce7-13b7-494e-afd1-0cf47a48680c",
    );
    expect(output).not.toContain("Duration:");
  });

  test("formats regular entries with duration and no verify line", () => {
    const [position] = parseCompanyPositions(degreeMdx);

    const output = formatCompanyPositions([position!]);

    expect(output).toContain(
      "## Bachelor of Science in Information Technology | Bukidnon State University",
    );
    expect(output).toContain("Duration: Aug, 2024 - Present");
    expect(output).toContain("Type: Student");
    expect(output).not.toContain("Issued:");
    expect(output).not.toContain("Verify:");
  });
});
