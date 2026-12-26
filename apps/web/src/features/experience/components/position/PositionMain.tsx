import { calculateDuration, formatDate } from "@/lib/utils";
import PositionDescription from "./PositionDescription";
import PositionMeta from "./PositionMeta";
import PositionPosition from "./PositionPosition";
import PositionSkills from "./PositionSkills";

interface PositionMainProps {
  employmentType: string;
  employmentPeriod?: string;
  employmentDuration?: string;
  fromDate?: string;
  toDate?: string;
  /** Single issue date for certifications — replaces the period/duration pair. */
  issuedDate?: string;
  instructor?: string;
  totalHours?: string | number;
  certificateUrl?: string;
  description: string;
  skills: string[];
  icon: string;
  title: string;
}

export default function PositionMain({
  employmentType,
  employmentPeriod,
  employmentDuration,
  fromDate,
  toDate,
  issuedDate,
  instructor,
  totalHours,
  certificateUrl,
  description,
  skills,
  icon,
  title,
}: PositionMainProps) {
  // Certifications have a single issue date instead of a period/duration pair.
  const isIssuedDate = Boolean(issuedDate);

  // Calculate period and duration from ISO dates if provided
  const period = isIssuedDate
    ? ""
    : fromDate && toDate
      ? `${formatDate(fromDate, "MM/yyyy")} - ${toDate.toLowerCase() === "present" ? "Present" : formatDate(toDate, "MM/yyyy")}`
      : employmentPeriod || "";

  const duration = isIssuedDate
    ? ""
    : fromDate && toDate
      ? calculateDuration(fromDate, toDate)
      : employmentDuration || "";

  return (
    <div className="flex flex-col px-3 sm:px-6 lg:px-8">
      <PositionPosition icon={icon} title={title} />
      <PositionMeta
        employmentType={employmentType}
        employmentPeriod={period}
        employmentDuration={duration}
        issuedDate={issuedDate}
        instructor={instructor}
        totalHours={totalHours}
        certificateUrl={certificateUrl}
      />
      <PositionDescription
        description={description}
        hasSkills={skills.length > 0}
      />
      <PositionSkills skills={skills} />
    </div>
  );
}
