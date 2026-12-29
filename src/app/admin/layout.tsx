import type { Metadata } from "next";
import { AdminShell } from "@/components/admin/admin-shell";
import { getAdminT } from "@/lib/i18n/admin-server";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getAdminT();
  return {
    title: {
      default: t.common.dashboardTitle,
      template: `%s | ${t.common.brandTitle}`,
    },
    robots: {
      index: false,
      follow: false,
    },
  };
}

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { locale } = await getAdminT();
  return <AdminShell locale={locale}>{children}</AdminShell>;
}
