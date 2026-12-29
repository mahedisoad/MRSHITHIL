import "server-only";
import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import type { ProfessionalTitleRow } from "@/types/database";

export async function getAdminProfessionalTitles(): Promise<ProfessionalTitleRow[]> {
  await requireAdmin();
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("professional_titles")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });

  if (error) {
    throw new Error(`Failed to load professional titles: ${error.message}`);
  }

  return (data ?? []) as ProfessionalTitleRow[];
}
