import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { getAdminCategories } from "@/lib/queries/admin-projects";
import { ProjectForm } from "@/components/admin/project-form";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "নতুন প্রজেক্ট",
};

export default async function NewProjectPage() {
  await requireAdmin();
  const categories = await getAdminCategories();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <Link
            href="/admin/projects"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-yale-blue hover:text-stormy-teal"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            প্রজেক্ট তালিকায় ফিরুন
          </Link>
          <h2 className="mt-2 text-xl font-semibold text-graphite sm:text-2xl">
            নতুন প্রজেক্ট তৈরি করুন
          </h2>
        </div>
      </div>

      <ProjectForm categories={categories} />
    </div>
  );
}
