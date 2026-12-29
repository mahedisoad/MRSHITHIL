import "server-only";
import { cookies } from "next/headers";
import {
  ADMIN_LOCALE_COOKIE,
  getAdminDictionary,
  normalizeAdminLocale,
  type AdminLocale,
} from "@/lib/i18n/admin";
import type { AdminDictionary } from "@/lib/i18n/dictionaries/bn";

export async function getAdminLocale(): Promise<AdminLocale> {
  const cookieStore = await cookies();
  return normalizeAdminLocale(cookieStore.get(ADMIN_LOCALE_COOKIE)?.value);
}

export async function getAdminT(): Promise<{
  locale: AdminLocale;
  t: AdminDictionary;
}> {
  const locale = await getAdminLocale();
  return {
    locale,
    t: getAdminDictionary(locale),
  };
}
