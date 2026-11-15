/**
 * Parses a date string or range (e.g., "Jan 2020 - Present") into a numeric timestamp
 */
export function parseDate(dateStr?: string): number {
  if (!dateStr || typeof dateStr !== "string") return 0;

  const normalizedStr = dateStr.trim().toLowerCase();
  if (normalizedStr.includes("present") || normalizedStr.includes("current")) {
    return Date.now();
  }

  const parts = dateStr.split(/\s+[-–—]\s+/);
  const dateToParse = (parts[parts.length - 1] ?? dateStr).trim();

  if (!dateToParse) return 0;

  const timestamp = new Date(dateToParse).getTime();
  return isNaN(timestamp) ? 0 : timestamp;
}
