"use client";

import { createContext, useContext } from "react";
import { getAdminDictionary, type AdminLocale } from "@/lib/i18n/admin";
import type { AdminDictionary } from "@/lib/i18n/dictionaries/bn";

interface AdminI18nContextValue {
  locale: AdminLocale;
  t: AdminDictionary;
}

const AdminI18nContext = createContext<AdminI18nContextValue>({
  locale: "bn",
  t: getAdminDictionary("bn"),
});

export function AdminI18nProvider({
  locale,
  children,
}: {
  locale: AdminLocale;
  children: React.ReactNode;
}) {
  const t = getAdminDictionary(locale);
  return (
    <AdminI18nContext.Provider value={{ locale, t }}>
      {children}
    </AdminI18nContext.Provider>
  );
}

export function useAdminI18n(): AdminI18nContextValue {
  return useContext(AdminI18nContext);
}
