import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { getAdminProjects } from "@/lib/queries/admin-projects";
import { ProjectsTable } from "@/components/admin/projects-table";
import { buttonClasses } from "@/components/ui/button";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "প্রজেক্ট পরিচালনা",
};

export default async function AdminProjectsPage() {
  await requireAdmin();
  const projects = await getAdminProjects();

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold text-graphite sm:text-2xl">
            প্রজেক্টসমূহ ({projects.length})
          </h2>
          <p className="mt-1 text-sm text-ink-muted">
            নতুন প্রজেক্ট তৈরি, সম্পাদনা, প্রকাশ এবং গ্যালারি ছবি পরিচালনা করুন।
          </p>
        </div>

        <Link
          href="/admin/projects/new"
          className={buttonClasses({ variant: "primary", size: "md" })}
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          নতুন প্রজেক্ট
        </Link>
      </div>

      <ProjectsTable projects={projects} />
    </div>
  );
}
