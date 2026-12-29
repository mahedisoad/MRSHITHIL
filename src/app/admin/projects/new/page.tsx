import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { getAdminCategories } from "@/lib/queries/admin-projects";
import { getAdminT } from "@/lib/i18n/admin-server";
import { ProjectForm } from "@/components/admin/project-form";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getAdminT();
  return { title: t.projects.newPageTitle };
}

export default async function NewProjectPage() {
  const [, categories, { t }] = await Promise.all([
    requireAdmin(),
    getAdminCategories(),
    getAdminT(),
  ]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <Link
            href="/admin/projects"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-yale-blue hover:text-stormy-teal"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            {t.projects.backToList}
          </Link>
          <h2 className="mt-2 text-xl font-semibold text-graphite sm:text-2xl">
            {t.projects.newHeading}
          </h2>
        </div>
      </div>

      <ProjectForm categories={categories} />
    </div>
  );
}
