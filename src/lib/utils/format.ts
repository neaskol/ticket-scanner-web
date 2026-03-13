import { CURRENCIES } from "@/lib/types";

/**
 * Format a number with locale-specific separators.
 */
export function formatNumber(value: number, locale: string = "fr"): string {
  return new Intl.NumberFormat(locale === "en" ? "en-US" : locale === "es" ? "es-ES" : "fr-FR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

/**
 * Get currency symbol from code.
 */
export function getCurrencySymbol(code: string): string {
  return CURRENCIES[code] ?? code;
}

/**
 * Format amount with currency symbol.
 */
export function formatAmount(amount: number, currency: string, locale: string = "fr"): string {
  const formatted = formatNumber(amount, locale);
  const symbol = getCurrencySymbol(currency);
  return `${formatted} ${symbol}`;
}
