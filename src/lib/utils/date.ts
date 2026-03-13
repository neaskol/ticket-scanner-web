/**
 * Format date string (YYYY-MM-DD) to localized format.
 */
export function formatDate(dateStr: string, locale: string = "fr"): string {
  if (!dateStr) return "—";
  const [y, m, d] = dateStr.split("-");
  if (locale === "en") return `${m}/${d}/${y}`;
  return `${d}/${m}/${y}`;
}

/**
 * Check if date is suspicious (future or > 6 months old).
 */
export function isDateSuspicious(dateStr: string): boolean {
  if (!dateStr) return false;
  const date = new Date(dateStr);
  const now = new Date();
  const sixMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 6, now.getDate());
  return date > now || date < sixMonthsAgo;
}

/**
 * Start of current month as ISO string.
 */
export function startOfMonth(): string {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), 1).toISOString();
}

/**
 * Start of today as ISO string.
 */
export function startOfDay(): string {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate()).toISOString();
}
