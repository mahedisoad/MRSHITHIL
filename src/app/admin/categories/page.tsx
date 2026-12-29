import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth";
import { getAdminCategories } from "@/lib/queries/admin-projects";
import { getAdminT } from "@/lib/i18n/admin-server";
import { CategoryManager } from "@/components/admin/category-manager";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getAdminT();
  return { title: t.categories.pageTitle };
}

export default async function AdminCategoriesPage() {
  const [, categories, { t }] = await Promise.all([
    requireAdmin(),
    getAdminCategories(),
    getAdminT(),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-graphite sm:text-2xl">
          {t.categories.heading}
        </h2>
        <p className="mt-1 text-sm text-ink-muted">{t.categories.subtitle}</p>
      </div>
      <CategoryManager categories={categories} />
    </div>
  );
}
