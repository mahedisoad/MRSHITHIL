import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import {
  getAdminCategories,
  getAdminProjectById,
} from "@/lib/queries/admin-projects";
import { ProjectForm } from "@/components/admin/project-form";
import { ProjectGalleryManager } from "@/components/admin/project-gallery-manager";
import { buttonClasses } from "@/components/ui/button";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "প্রজেক্ট সম্পাদনা",
};

export default async function EditProjectPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ created?: string }>;
}) {
  await requireAdmin();
  const [{ id }, query] = await Promise.all([params, searchParams]);

  const [{ project, images }, categories] = await Promise.all([
    getAdminProjectById(id),
    getAdminCategories(),
  ]);

  if (!project) {
    notFound();
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Link
            href="/admin/projects"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-yale-blue hover:text-stormy-teal"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            প্রজেক্ট তালিকায় ফিরুন
          </Link>
          <h2 className="mt-2 text-xl font-semibold text-graphite sm:text-2xl">
            {project.title}
          </h2>
        </div>

        {project.status === "published" ? (
          <Link
            href={`/projects/${encodeURIComponent(project.slug)}`}
            target="_blank"
            className={buttonClasses({ variant: "outline", size: "sm" })}
          >
            পাবলিক পেজ দেখুন
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        ) : null}
      </div>

      <ProjectGalleryManager projectId={project.id} initialImages={images} />
      <ProjectForm
        categories={categories}
        project={project}
        justCreated={query.created === "1"}
      />
    </div>
  );
}
