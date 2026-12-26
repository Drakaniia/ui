import { ArrowUpRight, FileText } from "lucide-react";
import { CalendarIcon, ClockIcon, UserIcon } from "@/components/common/Icons";
import { formatDate } from "@/lib/utils";

interface PositionMetaProps {
  employmentType: string;
  employmentPeriod: string;
  employmentDuration: string;
  /** Single issue date for certifications — replaces the period/duration pair. */
  issuedDate?: string;
  instructor?: string;
  totalHours?: string | number;
  certificateUrl?: string;
}

/**
 * Formats employment period from "Jan,2023-Oct,2023" to "01/2023-10/2023"
 * Handles different dash types: hyphen (-), em dash (—), en dash (–)
 */
function formatEmploymentPeriod(period: string): string {
  const monthMap: Record<string, string> = {
    jan: "01",
    feb: "02",
    mar: "03",
    apr: "04",
    may: "05",
    jun: "06",
    jul: "07",
    aug: "08",
    sep: "09",
    oct: "10",
    nov: "11",
    dec: "12",
  };

  // Split by various dash types (hyphen, em dash, en dash)
  const parts = period.split(/[-—–]/);

  const formatPart = (part: string): string => {
    const trimmed = part.trim();
    // Handle "Present" or "present"
    if (trimmed.toLowerCase() === "present") return "Present";

    // Split by comma to get month and year
    const [month, year] = trimmed.split(",").map((s) => s.trim());
    if (!month || !year) return trimmed;

    const monthNum = monthMap[month.toLowerCase()];
    return monthNum ? `${monthNum}/${year}` : trimmed;
  };

  return parts.map(formatPart).join(" - ");
}

export default function PositionMeta({
  employmentType,
  employmentPeriod,
  employmentDuration,
  issuedDate,
  instructor,
  totalHours,
  certificateUrl,
}: PositionMetaProps) {
  const metaItems: { icon: React.ReactNode; value: string; href?: string }[] = [
    {
      icon: <UserIcon className="size-4" />,
      value: employmentType,
    },
  ];

  if (issuedDate) {
    // Certifications: show the issue date plus optional instructor/hours.
    metaItems.push({
      icon: <CalendarIcon className="size-4" />,
      value: `Issued: ${formatDate(issuedDate, "MMMM dd, yyyy")}`,
    });

    if (instructor) {
      metaItems.push({
        icon: <UserIcon className="size-4" />,
        value: `Instructor: ${instructor}`,
      });
    }

    if (totalHours) {
      metaItems.push({
        icon: <ClockIcon className="size-4" />,
        value: `${totalHours} hours`,
      });
    }

    if (certificateUrl) {
      metaItems.push({
        icon: <FileText className="size-4" aria-hidden="true" />,
        value: "View Certificate",
        href: certificateUrl,
      });
    }
  } else {
    metaItems.push(
      {
        icon: <CalendarIcon className="size-4" />,
        value: formatEmploymentPeriod(employmentPeriod),
      },
      {
        icon: <ClockIcon className="size-4" />,
        value: employmentDuration,
      },
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border border-dashed border-edge bg-muted/30 px-4 py-3">
      {metaItems.map(({ icon, value, href }, index) => (
        <div
          // biome-ignore lint/suspicious/noArrayIndexKey: meta items are static
          key={index}
          className="flex min-w-0 items-center gap-2 text-left text-sm text-muted-foreground [&_svg]:shrink-0"
        >
          {icon}
          {href ? (
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex items-center gap-1 font-medium text-link underline underline-offset-4 hover:text-foreground"
            >
              {value}
              <ArrowUpRight className="size-3.5 text-muted-foreground group-hover:text-foreground" />
            </a>
          ) : (
            value
          )}
        </div>
      ))}
    </div>
  );
}
