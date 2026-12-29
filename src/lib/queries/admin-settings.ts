import "server-only";
import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import type { SiteSettingsRow } from "@/types/database";

export async function getAdminSiteSettings(): Promise<SiteSettingsRow> {
  await requireAdmin();
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("site_settings")
    .select("*")
    .eq("id", 1)
    .single<SiteSettingsRow>();

  if (error || !data) {
    throw new Error(
      `Failed to load site_settings: ${error?.message ?? "Row not found"}`
    );
  }

  return data;
}
