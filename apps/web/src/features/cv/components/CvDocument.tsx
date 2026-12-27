import Link from "next/link";
import {
  GlobeIcon,
  MailIcon,
  MapPinIcon,
  PhoneIcon,
  ExternalLinkIcon,
} from "lucide-react";
import {
  GitHubBrandIcon,
  LinkedInBrandIcon,
} from "@/components/common/BrandIcons";
import { formatCvDateRange, type CvData } from "../lib/cv-data";

interface CvDocumentProps {
  cv: CvData;
}

function CvSection({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="mt-7 first:mt-0">
      <div className="mb-3 flex items-center gap-3">
        <h2 className="shrink-0 text-[15px] font-bold tracking-tight text-[#004f90] dark:text-sky-400 print:text-[#004f90]">
          {title}
        </h2>
        <div
          aria-hidden="true"
          className="h-px flex-1 bg-[#004f90]/30 dark:bg-sky-400/30 print:bg-[#004f90]/40"
        />
      </div>
      <div className="space-y-4">{children}</div>
    </section>
  );
}

export function CvDocument({ cv }: CvDocumentProps) {
  const websiteLabel = cv.website.replace(/^https?:\/\//, "");

  return (
    <article
      aria-label={`${cv.name} Curriculum Vitae`}
      className="mx-auto w-full max-w-[850px] border border-edge bg-background px-6 py-8 text-left text-[14px] leading-relaxed text-foreground shadow-sm sm:px-12 sm:py-12 print:max-w-none print:border-0 print:bg-white print:p-0 print:text-black print:shadow-none"
    >
      {/* Header */}
      <header className="border-b border-dashed border-edge pb-6 text-center print:border-0 print:pb-4">
        <h1 className="text-3xl font-bold tracking-tight text-[#004f90] dark:text-sky-400 sm:text-4xl print:text-[#004f90]">
          {cv.name}
        </h1>
        {cv.headline && (
          <p className="mt-1.5 text-sm font-medium text-[#004f90]/85 dark:text-sky-300/90 print:text-[#004f90]">
            {cv.headline}
          </p>
        )}

        <ul className="mt-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-xs text-[#004f90] dark:text-sky-300 sm:text-[13px] print:text-[#004f90]">
          <li className="inline-flex items-center gap-1.5">
            <MapPinIcon className="size-3.5 shrink-0" aria-hidden="true" />
            <span>{cv.location}</span>
          </li>
          <li>
            <a
              href={`mailto:${cv.email}`}
              className="inline-flex items-center gap-1.5 hover:underline underline-offset-4"
            >
              <MailIcon className="size-3.5 shrink-0" aria-hidden="true" />
              <span>{cv.email}</span>
            </a>
          </li>
          {cv.phone && (
            <li>
              <a
                href={`tel:${cv.phone.replace(/\s+/g, "")}`}
                className="inline-flex items-center gap-1.5 hover:underline underline-offset-4"
              >
                <PhoneIcon className="size-3.5 shrink-0" aria-hidden="true" />
                <span>{cv.phone}</span>
              </a>
            </li>
          )}
          <li>
            <a
              href={cv.website}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 hover:underline underline-offset-4"
            >
              <GlobeIcon className="size-3.5 shrink-0" aria-hidden="true" />
              <span>{websiteLabel}</span>
            </a>
          </li>
          {cv.socialNetworks.map((social) => (
            <li key={social.network}>
              <a
                href={social.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 hover:underline underline-offset-4"
              >
                {social.network === "GitHub" ? (
                  <GitHubBrandIcon
                    className="size-3.5 shrink-0"
                    aria-hidden="true"
                  />
                ) : (
                  <LinkedInBrandIcon
                    className="size-3.5 shrink-0"
                    aria-hidden="true"
                  />
                )}
                <span>{social.username}</span>
              </a>
            </li>
          ))}
        </ul>
      </header>

      {/* Education */}
      {cv.education.length > 0 && (
        <CvSection title="Education">
          {cv.education.map((edu) => {
            const dateRange = formatCvDateRange(edu);
            return (
              <div
                key={`${edu.institution}-${edu.area}`}
                className="grid gap-1 sm:grid-cols-[2.75rem_1fr_auto] sm:gap-x-3"
              >
                <div className="font-bold text-foreground">
                  {edu.degree || "—"}
                </div>
                <div className="min-w-0">
                  <h3 className="font-normal">
                    <strong className="font-semibold">{edu.institution}</strong>
                    {edu.area ? `, ${edu.area}` : ""}
                  </h3>
                  {edu.summary && (
                    <p className="mt-0.5 text-muted-foreground print:text-black/80">
                      {edu.summary}
                    </p>
                  )}
                  {edu.highlights.length > 0 && (
                    <ul className="mt-1 list-disc space-y-0.5 pl-4 text-[13.5px] text-foreground/90">
                      {edu.highlights.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  )}
                </div>
                <div className="text-xs text-muted-foreground sm:text-right sm:text-[13px] print:text-black/75">
                  {edu.location && <div>{edu.location}</div>}
                  {dateRange && <div>{dateRange}</div>}
                </div>
              </div>
            );
          })}
        </CvSection>
      )}

      {/* Experience */}
      {cv.experience.length > 0 && (
        <CvSection title="Experience">
          {cv.experience.map((exp) => {
            const dateRange = formatCvDateRange(exp);
            return (
              <div
                key={`${exp.company}-${exp.position}`}
                className="grid gap-1 sm:grid-cols-[1fr_auto] sm:gap-x-4"
              >
                <div className="min-w-0">
                  <h3 className="font-normal">
                    <strong className="font-semibold">{exp.company}</strong>
                    {exp.position ? `, ${exp.position}` : ""}
                  </h3>
                  {exp.summary && (
                    <p className="mt-0.5 text-muted-foreground print:text-black/80">
                      {exp.summary}
                    </p>
                  )}
                  {exp.highlights.length > 0 && (
                    <ul className="mt-1 list-disc space-y-0.5 pl-4 text-[13.5px] text-foreground/90">
                      {exp.highlights.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  )}
                </div>
                <div className="text-xs text-muted-foreground sm:text-right sm:text-[13px] print:text-black/75">
                  {exp.location && <div>{exp.location}</div>}
                  {dateRange && <div>{dateRange}</div>}
                </div>
              </div>
            );
          })}
        </CvSection>
      )}

      {/* Projects */}
      {cv.projects.length > 0 && (
        <CvSection title="Projects">
          {cv.projects.map((project) => {
            const dateRange = formatCvDateRange(project);
            return (
              <div
                key={project.slug}
                className="grid gap-1 sm:grid-cols-[1fr_auto] sm:gap-x-4"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-baseline gap-x-2">
                    <h3 className="font-semibold">
                      <Link
                        href={`/projects/${project.slug}`}
                        className="text-[#004f90] hover:underline underline-offset-4 dark:text-sky-400 print:text-[#004f90]"
                      >
                        {project.name}
                      </Link>
                    </h3>
                    {project.url && (
                      <a
                        href={project.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Open ${project.name} external link`}
                        className="inline-flex items-center gap-0.5 text-xs text-muted-foreground hover:text-foreground print:hidden"
                      >
                        <ExternalLinkIcon className="size-3" />
                      </a>
                    )}
                  </div>
                  <p className="mt-0.5 text-foreground/90">{project.summary}</p>
                  {project.highlights.length > 0 && (
                    <ul className="mt-1 list-disc space-y-0.5 pl-4 text-[13.5px] text-muted-foreground print:text-black/80">
                      {project.highlights.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  )}
                </div>
                {dateRange && (
                  <div className="text-xs text-muted-foreground sm:text-right sm:text-[13px] print:text-black/75">
                    {dateRange}
                  </div>
                )}
              </div>
            );
          })}
        </CvSection>
      )}

      {/* Certifications */}
      {cv.certifications.length > 0 && (
        <CvSection title="Certifications">
          {cv.certifications.map((cert) => {
            const dateRange = formatCvDateRange(cert);
            return (
              <div
                key={cert.name}
                className="grid gap-1 sm:grid-cols-[1fr_auto] sm:gap-x-4"
              >
                <div className="min-w-0">
                  <h3 className="font-semibold">
                    {cert.url ? (
                      <a
                        href={cert.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[#004f90] hover:underline underline-offset-4 dark:text-sky-400 print:text-[#004f90]"
                      >
                        {cert.name}
                      </a>
                    ) : (
                      cert.name
                    )}
                  </h3>
                  {cert.summary && (
                    <p className="mt-0.5 text-xs text-muted-foreground sm:text-[13px] print:text-black/80">
                      {cert.summary}
                    </p>
                  )}
                  {cert.highlights.length > 0 && (
                    <ul className="mt-1 list-disc space-y-0.5 pl-4 text-[13.5px] text-foreground/90">
                      {cert.highlights.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  )}
                </div>
                <div className="text-xs text-muted-foreground sm:text-right sm:text-[13px] print:text-black/75">
                  {cert.location && <div>{cert.location}</div>}
                  {dateRange && <div>{dateRange}</div>}
                </div>
              </div>
            );
          })}
        </CvSection>
      )}

      {/* Selected Honors */}
      {cv.honors.length > 0 && (
        <CvSection title="Selected Honors">
          <ul className="list-disc space-y-1 pl-4 text-[13.5px] text-foreground/90">
            {cv.honors.map((honor) => (
              <li key={honor}>{honor}</li>
            ))}
          </ul>
        </CvSection>
      )}

      {/* Skills */}
      {cv.skills.length > 0 && (
        <CvSection title="Skills">
          <ul className="space-y-1 text-[13.5px]">
            {cv.skills.map((skill) => (
              <li key={skill.label}>
                <strong className="font-semibold">{skill.label}:</strong>{" "}
                <span className="text-foreground/90">{skill.details}</span>
              </li>
            ))}
          </ul>
        </CvSection>
      )}
    </article>
  );
}
