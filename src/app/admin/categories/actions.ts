"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { isValidEnglishSlug } from "@/lib/utils/slug";

const categorySchema = z.object({
  name: z.string().trim().min(1, "ক্যাটাগরির নাম লিখুন।").max(100),
  slug: z
    .string()
    .trim()
    .min(1, "ইংরেজি স্লাগ লিখুন।")
    .max(100)
    .refine(isValidEnglishSlug, {
      message: "স্লাগে শুধুমাত্র ছোট হাতের ইংরেজি অক্ষর, সংখ্যা ও হাইফেন (-) ব্যবহার করুন।",
    }),
  description: z.string().trim().max(500).default(""),
  sort_order: z.coerce.number().int().min(0).max(9999).default(0),
});

export interface ActionResult {
  error?: string;
  success?: string;
}

export async function createCategoryAction(
  _prev: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  await requireAdmin();

  const parsed = categorySchema.safeParse({
    name: formData.get("name"),
    slug: formData.get("slug"),
    description: formData.get("description") ?? "",
    sort_order: formData.get("sort_order") ?? 0,
  });

  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "তথ্যগুলো সঠিকভাবে দিন।",
    };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("project_categories")
    .insert(parsed.data);

  if (error) {
    if (error.code === "23505") {
      return { error: "এই স্লাগটি ইতিমধ্যে ব্যবহৃত হয়েছে।" };
    }
    return { error: "ক্যাটাগরি সংরক্ষণ করা যায়নি।" };
  }

  revalidatePath("/admin/categories");
  revalidatePath("/projects");
  return { success: "নতুন ক্যাটাগরি যোগ করা হয়েছে।" };
}

export async function updateCategoryAction(
  id: string,
  _prev: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  await requireAdmin();

  const parsed = categorySchema.safeParse({
    name: formData.get("name"),
    slug: formData.get("slug"),
    description: formData.get("description") ?? "",
    sort_order: formData.get("sort_order") ?? 0,
  });

  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "তথ্যগুলো সঠিকভাবে দিন।",
    };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("project_categories")
    .update(parsed.data)
    .eq("id", id);

  if (error) {
    if (error.code === "23505") {
      return { error: "এই স্লাগটি ইতিমধ্যে ব্যবহৃত হয়েছে।" };
    }
    return { error: "ক্যাটাগরি হালনাগাদ করা যায়নি।" };
  }

  revalidatePath("/admin/categories");
  revalidatePath("/projects");
  return { success: "ক্যাটাগরি হালনাগাদ হয়েছে।" };
}

export async function deleteCategoryAction(id: string): Promise<ActionResult> {
  await requireAdmin();

  const supabase = await createClient();
  const { error } = await supabase
    .from("project_categories")
    .delete()
    .eq("id", id);

  if (error) {
    return { error: "ক্যাটাগরি মুছে ফেলা যায়নি।" };
  }

  revalidatePath("/admin/categories");
  revalidatePath("/projects");
  return { success: "ক্যাটাগরি মুছে ফেলা হয়েছে।" };
}
