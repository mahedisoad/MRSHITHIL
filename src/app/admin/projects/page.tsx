import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { getAdminProjects } from "@/lib/queries/admin-projects";
import { getAdminT } from "@/lib/i18n/admin-server";
import { ProjectsTable } from "@/components/admin/projects-table";
import { buttonClasses } from "@/components/ui/button";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getAdminT();
  return { title: t.projects.listPageTitle };
}

export default async function AdminProjectsPage() {
  const [, projects, { t }] = await Promise.all([
    requireAdmin(),
    getAdminProjects(),
    getAdminT(),
  ]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold text-graphite sm:text-2xl">
            {t.projects.heading(projects.length)}
          </h2>
          <p className="mt-1 text-sm text-ink-muted">{t.projects.subtitle}</p>
        </div>

        <Link
          href="/admin/projects/new"
          className={buttonClasses({ variant: "primary", size: "md" })}
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          {t.projects.newButton}
        </Link>
      </div>

      <ProjectsTable projects={projects} />
    </div>
  );
}
