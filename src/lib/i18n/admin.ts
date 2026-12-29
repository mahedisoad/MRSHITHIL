import { adminBn, type AdminDictionary } from "@/lib/i18n/dictionaries/bn";
import { adminEn } from "@/lib/i18n/dictionaries/en";

export type AdminLocale = "bn" | "en";
export const ADMIN_LOCALE_COOKIE = "admin_locale";

export function normalizeAdminLocale(value: string | undefined | null): AdminLocale {
  return value === "en" ? "en" : "bn";
}

export function getAdminDictionary(locale: AdminLocale): AdminDictionary {
  return locale === "en" ? adminEn : adminBn;
}
