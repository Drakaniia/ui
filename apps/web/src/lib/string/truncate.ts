/**
 * Truncates text to a maximum length with ellipsis
 */
export function truncate(text: string, maxLength: number = 160): string {
  return text.length > maxLength ? text.slice(0, maxLength - 3) + "..." : text;
}
