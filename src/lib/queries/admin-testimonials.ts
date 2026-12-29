import "server-only";
import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import type { TestimonialRow } from "@/types/database";

export async function getAdminTestimonials(): Promise<TestimonialRow[]> {
  await requireAdmin();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("testimonials")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(`Failed to load testimonials: ${error.message}`);
  }

  return (data as TestimonialRow[]) ?? [];
}
