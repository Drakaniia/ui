# CCNA Education Entry — Specification

## Overview

Add a new credential entry — **CCNA: Introduction to Networks** (Cisco Networking Academy) — to the `/education` page. The entry displays a course badge image, course metadata (issued date, instructor, total hours), a skills tag list, and a link to the Credly verification page. The same content must also surface in the LLM-facing endpoints (`/education.md` and `/llms-full.txt`), which derive their text from the same MDX file.

No code changes have been made yet — this document captures the agreed scope.

## Source Data (from the request)

- **Course**: CCNA: Introduction to Networks (NetAcad course code: `T187_CCNA: Introduction to Networks`)
- **Official description**: "The first in a three-course series to build your networking skills and get ready for CCNA certification and associate-level jobs."
- **Issued date**: May 07, 2026
- **Instructor**: Raul Lecaros
- **Total hours**: 70
- **Academy**: Bukidnon State University
- **Issuer**: Cisco (badge issued by Cisco)
- **Course "Skills you learn"**: Network Fundamentals, Security Fundamentals, Switching
- **Badge skills (secondary list, NOT used as tags)**: Ethernet, IP connectivity, IP services, IP Subnetting, IPv4 and IPv6 Addressing
- **Badge details**: Earner has knowledge of networking including IP addressing, how physical/data-link protocols support Ethernet, and can configure connectivity between switches, routers, and end devices to provide access to local and remote resources. Participated in up to 54 labs, ~14 hours of hands-on labs using Cisco hardware or Packet Tracer.
- **Earning criteria**: Passing grade from Networking Academy instructor; passing score on final exam.
- **Verification URL** (Credly): `https://www.credly.com/badges/b9b52ce7-13b7-494e-afd1-0cf47a48680c`
- **Badge image**: `ccna-introduction-to-networks-badge.png` (600×600 PNG, RGBA) — currently at the **project root**; must be moved into `public/images/`.

## Decisions (from interview)

| # | Question | Decision |
|---|----------|----------|
| 1 | Placement on page | **Top of the page** — above the existing BukSU BSIT entry |
| 2 | Company header name | **Cisco Networking Academy** (matches badge "Issued by Cisco") |
| 3 | Relationship to BukSU block | **Separate standalone block** (own company header + credential details) |
| 4 | Skills tags | **Course "Skills you learn" list only**: Network Fundamentals, Security Fundamentals, Switching |
| 5 | Badge image display | **Show the badge image** — move to `public/images/` and display it |
| 6 | Description content | **Official description + bullets** (a bullet or two on what was covered) |
| 7 | Extra metadata (date/instructor/hours) | **Extend the meta row** — add new fields so Issued date / Instructor / Total hours render in the meta bar (component change) |
| 8 | Verify link | **Link to the Credly badge page** from the entry |
| 9 | Company header slots | **Use the badge as the logo**; name = Cisco Networking Academy; location = Malaybalay City, Bukidnon (BukSU); website = **Credly badge URL** (see open question #1 → resolved) |
| 10 | Employment type label | **"Certification"** |
| 11 | Position icon | **GraduateIcon** (consistent with other education entries) |
| 12 | LLM endpoints (`/education.md`, `/llms-full.txt`) | **Include the entry** — extend parsing so it appears there too |

## Current Architecture (context)

- `/education` renders `src/features/education/content/education.mdx` through Fumadocs MDX (`app/education/page.tsx` → `educationSource` → `DocsLayout`/`DocsPage`).
- Each entry in the MDX is a `<div>` containing:
  - A hidden `<h2>` heading (opacity-0, for TOC) — e.g. `## Bukidnon State University`
  - A `<CompanyMain>` block (logo, name, location, website, country flag)
  - A `<PositionMain>` block (icon, title, meta row, description, skills tags)
- `PositionMain` currently renders:
  - `PositionPosition` (icon + title)
  - `PositionMeta` (three cells: employment type, period, duration — computed from `fromDate`/`toDate`)
  - `PositionDescription` (markdown bullets)
  - `PositionSkills` (tag list)
- LLM text: `src/lib/content/company-llm.ts` parses the raw MDX with `parseCompanyPositions()` (regexes for `CompanyMain` + `PositionMain` props) and formats it with `formatCompanyPositions()`. Used by `getEducationLLMText()` → `/education.md` and `/llms-full.txt`.
- Image convention: company logos live in `public/images/experience/` (e.g. `buksu-logo.png`) and are rendered by `CompanyLogo` at ~64–80px with `object-cover`.
- The MDX is also consumed by the prefetch manifest script (`scripts/generate-prefetch-manifest.ts`, references `education/content/education.mdx`) — no change expected, but verify the page still builds.

## Detailed Requirements

### 1. Badge image placement

- Move `ccna-introduction-to-networks-badge.png` from the project root to **`public/images/education/ccna-introduction-to-networks-badge.png`** (dedicated education folder — resolved decision).
- Render it in the `CompanyMain` logo slot (the `companyLogo` prop) per decision #9. It's a square badge, so it fits the square logo box; keep `CompanyLogo`'s existing `object-cover` + `rounded-lg` + `corner-squircle` treatment.

### 2. New entry in `education.mdx`

Append (or prepend, per decision #1) a new block at the **top** of the file, matching the existing structure:

```mdx
<div className="absolute opacity-0 pointer-events-none h-0 w-0 overflow-hidden">
  ## CCNA: Introduction to Networks
</div>
<div className="border-r border-b border-border-edge border-dashed sm:mr-6">
  <CompanyMain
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
    icon="GraduateIcon"
    skills={["Network Fundamentals", "Security Fundamentals", "Switching"]}
    description={`The first in a three-course series to build your networking skills and get ready for CCNA certification and associate-level jobs.

- Learned IP addressing and how physical and data-link protocols support Ethernet.
- Configured connectivity between switches, routers, and end devices to provide access to local and remote resources.
- Completed up to 54 labs with roughly 14 hours of hands-on labs using Cisco hardware and Packet Tracer.`}
  />
</div>
```

> **Date note:** this entry uses the new optional `issuedDate` prop (not `fromDate`/`toDate`) so the meta row renders a single "Issued: May 07, 2026" cell instead of the period/duration pair — see §3. This is the core component change.

> **Verify link note (resolved):** The `companyWebsite` slot points to the **Credly badge URL** (`https://www.credly.com/badges/b9b52ce7-13b7-494e-afd1-0cf47a48680c`); `netacad.com` is omitted entirely.

### 3. Component change: extend the meta row

To show Issued date, Instructor, and Total hours (decision #7), extend the position components with **optional** props so existing entries are unaffected:

- `PositionMain` (`src/features/experience/components/position/PositionMain.tsx`): accept optional `issuedDate?: string`, `instructor?: string`, `totalHours?: string | number`.
- `PositionMeta` (`.../PositionMeta.tsx`): accept and render the new optional fields as additional cells in the meta row (with existing `UserIcon`/`CalendarIcon`/`ClockIcon` styling or new icons, e.g. a user icon for instructor and a clock for hours).
- **Date handling:** when `issuedDate` is present, render it as a single **"Issued: May 07, 2026"** cell (full date with day — resolved decision) instead of the period/duration pair. Do NOT pass the same date as `fromDate`/`toDate` as a workaround. Keep `fromDate`/`toDate` logic untouched for existing entries.
- The `employmentType` cell shows "Certification" as decided.

> These components are shared with the `/experience` page, so changes must be strictly additive/optional (backward compatible). Existing experience entries must render identically.

### 4. LLM endpoints (`/education.md`, `/llms-full.txt`)

- `parseCompanyPositions()` in `src/lib/content/company-llm.ts` splits on `<CompanyMain` and extracts `PositionMain` props — the new entry will be picked up automatically since it uses the same component structure.
- Extend `parseCompanyPositions()`/`formatCompanyPositions()` to also capture the new fields (issued date, instructor, total hours, plus the company website for the verify link) and render them in the markdown output, e.g.:
  ```md
  ### CCNA: Introduction to Networks | Cisco Networking Academy
  Issued: May 07, 2026
  Type: Certification
  Instructor: Raul Lecaros
  Total Hours: 70
  Skills: Network Fundamentals, Security Fundamentals, Switching
  <description>
  Verify: https://www.credly.com/badges/b9b52ce7-13b7-494e-afd1-0cf47a48680c
  ```
- Keep the parser's fallback behavior (`stripJsxFallback`) intact.
- Add a unit test for the parser extension (repo convention: `src/**/*.test.ts`; there are currently no tests for `company-llm.ts`, so a new `src/lib/content/company-llm.test.ts` is appropriate).

### 5. Skills tags

Render exactly three tags (decision #4):
`Network Fundamentals`, `Security Fundamentals`, `Switching`.

The badge's secondary skill list (Ethernet, IP connectivity, IP services, IP Subnetting, IPv4/IPv6 Addressing) is **not** used as tags; it may inform description wording only.

### 6. Accessible name / TOC

- Keep the hidden `## CCNA: Introduction to Networks` heading (matches existing entries, powers the TOC).
- `companyLogoAlt` must be descriptive (set above).

## Files to touch (summary)

| File | Change |
|------|--------|
| `ccna-introduction-to-networks-badge.png` | Move from root → `public/images/education/` (then delete from root) |
| `src/features/education/content/education.mdx` | Add the new entry block at the top |
| `src/features/experience/components/position/PositionMain.tsx` | Accept optional `issuedDate`/`instructor`/`totalHours`; render single issued-date instead of period/duration when provided |
| `src/features/experience/components/position/PositionMeta.tsx` | Render new meta cells |
| `src/lib/content/company-llm.ts` | Parse + format new fields for LLM endpoints |
| `src/lib/content/company-llm.test.ts` (new) | Unit test for parser with new fields |

## Verification

1. `bunx fumadocs-mdx ./src/source.config.ts` (generate Fumadocs source before typecheck — per `.github/workflows/ci.yml`).
2. `bun run lint`, typecheck (`tsc --noEmit`), and relevant tests.
3. Load `/education` locally: confirm the new block is first, badge renders, meta row shows Certification / Issued: May 07, 2026 / Instructor / 70 hours, three skill tags render, and the logo/badge links to the Credly page.
4. Load `/education.md` and `/llms-full.txt`: confirm the CCNA entry appears with the new metadata.
5. Confirm `/experience` page renders identically (components are shared).

## Open questions / assumptions

All originally-open questions are now **resolved**:

1. **Verify link vs. academy website** — RESOLVED: `companyWebsite` = Credly badge URL; `netacad.com` omitted. (Note: the Credly URL will also be captured for the LLM endpoints' "Verify" line.)
2. **Issued date format** — RESOLVED: full date with day, "Issued: May 07, 2026".
3. **Badge image directory** — RESOLVED: `public/images/education/`.

Remaining assumptions (can still be adjusted during implementation):

- **Description bullets**: drafted above from the badge details; wording can be adjusted.
- **Country flag**: `PH` (Malaybalay City, Bukidnon) — consistent with the BukSU entry.
- **Component change scope**: new props are optional and backward compatible so the `/experience` page is unaffected.
