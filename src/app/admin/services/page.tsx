import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth";
import { getAdminCategories } from "@/lib/queries/admin-projects";
import { getAdminServices } from "@/lib/queries/admin-services";
import { getAdminT } from "@/lib/i18n/admin-server";
import { ServiceManager } from "@/components/admin/service-manager";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getAdminT();
  return { title: t.services.pageTitle };
}

export default async function AdminServicesPage() {
  const [, services, categories, { t }] = await Promise.all([
    requireAdmin(),
    getAdminServices(),
    getAdminCategories(),
    getAdminT(),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-graphite sm:text-2xl">
          {t.services.heading(services.length)}
        </h2>
        <p className="mt-1 text-sm text-ink-muted">{t.services.subtitle}</p>
      </div>
      <ServiceManager initialServices={services} categories={categories} />
    </div>
  );
}
