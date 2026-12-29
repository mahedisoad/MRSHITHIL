"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { getAdminT } from "@/lib/i18n/admin-server";

export interface TitleActionState {
  error?: string;
  success?: string;
}

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function buildTitleSchema(t: Awaited<ReturnType<typeof getAdminT>>["t"]) {
  return z.object({
    title_bn: z
      .string()
      .trim()
      .min(1, t.titles.validation.bnRequired)
      .max(120, t.titles.validation.tooLong),
    title_en: z
      .string()
      .trim()
      .max(120, t.titles.validation.tooLong)
      .transform((v) => (v === "" ? null : v)),
    is_visible: z.boolean().default(true),
    sort_order: z.coerce.number().int().min(0).max(9999).default(0),
  });
}

function revalidateTitles() {
  revalidatePath("/admin/titles");
  revalidatePath("/");
  revalidatePath("/about");
}

export async function createTitleAction(
  _prev: TitleActionState,
  formData: FormData
): Promise<TitleActionState> {
  const [, { t }] = await Promise.all([requireAdmin(), getAdminT()]);

  const parsed = buildTitleSchema(t).safeParse({
    title_bn: formData.get("title_bn"),
    title_en: formData.get("title_en") ?? "",
    is_visible: formData.get("is_visible") === "on",
    sort_order: formData.get("sort_order") ?? 0,
  });

  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? t.titles.validation.genericInvalid,
    };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("professional_titles").insert(parsed.data);

  if (error) return { error: t.titles.messages.createError };

  revalidateTitles();
  return { success: t.titles.messages.created };
}

export async function updateTitleAction(
  id: string,
  _prev: TitleActionState,
  formData: FormData
): Promise<TitleActionState> {
  const [, { t }] = await Promise.all([requireAdmin(), getAdminT()]);

  if (!UUID_RE.test(id)) {
    return { error: t.titles.validation.genericInvalid };
  }

  const parsed = buildTitleSchema(t).safeParse({
    title_bn: formData.get("title_bn"),
    title_en: formData.get("title_en") ?? "",
    is_visible: formData.get("is_visible") === "on",
    sort_order: formData.get("sort_order") ?? 0,
  });

  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? t.titles.validation.genericInvalid,
    };
  }

  const supabase = await createClient();
  const { data: updated, error } = await supabase
    .from("professional_titles")
    .update(parsed.data)
    .eq("id", id)
    .select("id")
    .maybeSingle();

  if (error || !updated) return { error: t.titles.messages.updateError };

  revalidateTitles();
  return { success: t.titles.messages.updated };
}

export async function toggleTitleVisibilityAction(
  id: string,
  nextVisible: boolean
): Promise<TitleActionState> {
  const [, { t }] = await Promise.all([requireAdmin(), getAdminT()]);

  if (!UUID_RE.test(id)) {
    return { error: t.titles.messages.statusError };
  }

  const supabase = await createClient();
  const { data: updated, error } = await supabase
    .from("professional_titles")
    .update({ is_visible: nextVisible })
    .eq("id", id)
    .select("id")
    .maybeSingle();

  if (error || !updated) return { error: t.titles.messages.statusError };

  revalidateTitles();
  return {
    success: nextVisible ? t.titles.messages.shown : t.titles.messages.hidden,
  };
}

export async function reorderTitlesAction(
  orderedIds: string[]
): Promise<TitleActionState> {
  const [, { t }] = await Promise.all([requireAdmin(), getAdminT()]);

  if (
    !Array.isArray(orderedIds) ||
    orderedIds.length === 0 ||
    orderedIds.some((id) => !UUID_RE.test(id))
  ) {
    return { error: t.titles.messages.reorderError };
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("admin_reorder_professional_titles", {
    ordered_ids: orderedIds,
  });

  if (error) return { error: t.titles.messages.reorderError };

  revalidateTitles();
  return { success: t.titles.messages.reordered };
}

export async function deleteTitleAction(id: string): Promise<TitleActionState> {
  const [, { t }] = await Promise.all([requireAdmin(), getAdminT()]);

  if (!UUID_RE.test(id)) {
    return { error: t.titles.messages.deleteError };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("professional_titles")
    .delete()
    .eq("id", id);

  if (error) return { error: t.titles.messages.deleteError };

  revalidateTitles();
  return { success: t.titles.messages.deleted };
}
