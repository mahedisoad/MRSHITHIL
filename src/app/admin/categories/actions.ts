"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { isValidEnglishSlug } from "@/lib/utils/slug";
import { getAdminT } from "@/lib/i18n/admin-server";

export interface ActionResult {
  error?: string;
  success?: string;
}

export async function createCategoryAction(
  _prev: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  const [, { t }] = await Promise.all([requireAdmin(), getAdminT()]);

  const categorySchema = z.object({
    name: z.string().trim().min(1, t.categories.validation.nameRequired).max(100),
    slug: z
      .string()
      .trim()
      .min(1, t.categories.validation.slugRequired)
      .max(100)
      .refine(isValidEnglishSlug, {
        message: t.categories.validation.slugInvalid,
      }),
    description: z.string().trim().max(500).default(""),
    sort_order: z.coerce.number().int().min(0).max(9999).default(0),
  });

  const parsed = categorySchema.safeParse({
    name: formData.get("name"),
    slug: formData.get("slug"),
    description: formData.get("description") ?? "",
    sort_order: formData.get("sort_order") ?? 0,
  });

  if (!parsed.success) {
    return {
      error:
        parsed.error.issues[0]?.message ?? t.categories.validation.genericInvalid,
    };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("project_categories")
    .insert(parsed.data);

  if (error) {
    if (error.code === "23505") {
      return { error: t.categories.messages.duplicateSlug };
    }
    return { error: t.categories.messages.saveError };
  }

  revalidatePath("/admin/categories");
  revalidatePath("/projects");
  return { success: t.categories.messages.created };
}

export async function updateCategoryAction(
  id: string,
  _prev: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  const [, { t }] = await Promise.all([requireAdmin(), getAdminT()]);

  const categorySchema = z.object({
    name: z.string().trim().min(1, t.categories.validation.nameRequired).max(100),
    slug: z
      .string()
      .trim()
      .min(1, t.categories.validation.slugRequired)
      .max(100)
      .refine(isValidEnglishSlug, {
        message: t.categories.validation.slugInvalid,
      }),
    description: z.string().trim().max(500).default(""),
    sort_order: z.coerce.number().int().min(0).max(9999).default(0),
  });

  const parsed = categorySchema.safeParse({
    name: formData.get("name"),
    slug: formData.get("slug"),
    description: formData.get("description") ?? "",
    sort_order: formData.get("sort_order") ?? 0,
  });

  if (!parsed.success) {
    return {
      error:
        parsed.error.issues[0]?.message ?? t.categories.validation.genericInvalid,
    };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("project_categories")
    .update(parsed.data)
    .eq("id", id);

  if (error) {
    if (error.code === "23505") {
      return { error: t.categories.messages.duplicateSlug };
    }
    return { error: t.categories.messages.updateError };
  }

  revalidatePath("/admin/categories");
  revalidatePath("/projects");
  return { success: t.categories.messages.updated };
}

export async function deleteCategoryAction(id: string): Promise<ActionResult> {
  const [, { t }] = await Promise.all([requireAdmin(), getAdminT()]);

  const supabase = await createClient();
  const { error } = await supabase
    .from("project_categories")
    .delete()
    .eq("id", id);

  if (error) {
    return { error: t.categories.messages.deleteError };
  }

  revalidatePath("/admin/categories");
  revalidatePath("/projects");
  return { success: t.categories.messages.deleted };
}
