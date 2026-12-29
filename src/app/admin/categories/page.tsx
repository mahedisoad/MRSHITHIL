import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth";
import { getAdminCategories } from "@/lib/queries/admin-projects";
import { CategoryManager } from "@/components/admin/category-manager";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "ক্যাটাগরি পরিচালনা",
};

export default async function AdminCategoriesPage() {
  await requireAdmin();
  const categories = await getAdminCategories();

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-graphite sm:text-2xl">
          প্রজেক্ট ক্যাটাগরি
        </h2>
        <p className="mt-1 text-sm text-ink-muted">
          নতুন ক্যাটাগরি যোগ, সম্পাদনা এবং প্রদর্শনের ক্রম নির্ধারণ করুন।
        </p>
      </div>
      <CategoryManager categories={categories} />
    </div>
  );
}
