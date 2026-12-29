import "server-only";
import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import type {
  ProjectCategoryRow,
  ProjectImageRow,
  ProjectRow,
} from "@/types/database";

export async function getAdminCategories(): Promise<ProjectCategoryRow[]> {
  await requireAdmin();
  const supabase = await createClient();
  const { data } = await supabase
    .from("project_categories")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("name", { ascending: true });

  return (data as ProjectCategoryRow[]) ?? [];
}

export interface AdminProjectListItem extends ProjectRow {
  category_name: string | null;
}

interface AdminProjectJoinRow extends ProjectRow {
  project_categories: { name: string } | null;
}

export async function getAdminProjects(): Promise<AdminProjectListItem[]> {
  await requireAdmin();
  const supabase = await createClient();

  const { data } = await supabase
    .from("projects")
    .select("*, project_categories(name)")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });

  return ((data as AdminProjectJoinRow[]) ?? []).map(
    ({ project_categories, ...p }) => ({
      ...p,
      category_name: project_categories?.name ?? null,
    })
  );
}

export async function getAdminProjectById(id: string): Promise<{
  project: ProjectRow | null;
  images: ProjectImageRow[];
}> {
  await requireAdmin();
  const supabase = await createClient();

  const [{ data: project }, { data: images }] = await Promise.all([
    supabase
      .from("projects")
      .select("*")
      .eq("id", id)
      .maybeSingle<ProjectRow>(),
    supabase
      .from("project_images")
      .select("*")
      .eq("project_id", id)
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: true }),
  ]);

  return {
    project: project ?? null,
    images: (images as ProjectImageRow[]) ?? [],
  };
}
