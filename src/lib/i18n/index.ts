import { translations } from "./translations";

export type Locale = "fr" | "en" | "es";

export const SUPPORTED_LOCALES: Locale[] = ["fr", "en", "es"];

export function t(key: string, locale: Locale = "fr"): string {
  return translations[locale]?.[key] ?? translations.fr?.[key] ?? key;
}

export function getLocaleFromStorage(): Locale {
  if (typeof window === "undefined") return "fr";
  const saved = localStorage.getItem("language");
  if (saved && SUPPORTED_LOCALES.includes(saved as Locale)) return saved as Locale;
  return "fr";
}

export function setLocaleToStorage(locale: Locale): void {
  localStorage.setItem("language", locale);
}
