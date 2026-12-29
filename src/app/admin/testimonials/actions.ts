"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { cleanupUnusedMediaFile } from "@/lib/media/cleanup";
import { getAdminT } from "@/lib/i18n/admin-server";
import type { TestimonialRow } from "@/types/database";

export interface TestimonialActionState {
  error?: string;
  success?: string;
}

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function buildTestimonialSchema(t: Awaited<ReturnType<typeof getAdminT>>["t"]) {
  return z.object({
    client_name: z
      .string()
      .trim()
      .min(1, t.testimonials.validation.nameRequired)
      .max(120),
    client_designation: z
      .string()
      .trim()
      .max(120)
      .transform((v) => (v === "" ? null : v)),
    content: z
      .string()
      .trim()
      .min(1, t.testimonials.validation.contentRequired)
      .max(2000),
    client_image_url: z
      .string()
      .trim()
      .max(1000)
      .transform((v) => (v === "" ? null : v)),
    rating: z
      .string()
      .trim()
      .transform((v) => {
        if (!v) return null;
        const n = Number(v);
        return Number.isInteger(n) && n >= 1 && n <= 5 ? n : NaN;
      })
      .refine((v) => v === null || !Number.isNaN(v), {
        message: t.testimonials.validation.genericInvalid,
      }),
    is_published: z.boolean().default(false),
    sort_order: z.coerce.number().int().min(0).max(9999).default(0),
  });
}

export async function createTestimonialAction(
  _prev: TestimonialActionState,
  formData: FormData
): Promise<TestimonialActionState> {
  const [, { t }] = await Promise.all([requireAdmin(), getAdminT()]);

  const parsed = buildTestimonialSchema(t).safeParse({
    client_name: formData.get("client_name"),
    client_designation: formData.get("client_designation") ?? "",
    content: formData.get("content"),
    client_image_url: formData.get("client_image_url") ?? "",
    rating: formData.get("rating") ?? "",
    is_published: formData.get("is_published") === "on",
    sort_order: formData.get("sort_order") ?? 0,
  });

  if (!parsed.success) {
    return {
      error:
        parsed.error.issues[0]?.message ??
        t.testimonials.validation.genericInvalid,
    };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("testimonials").insert(parsed.data);

  if (error) {
    return { error: t.testimonials.messages.createError };
  }

  revalidatePath("/admin/testimonials");
  revalidatePath("/");
  return { success: t.testimonials.messages.created };
}

export async function updateTestimonialAction(
  id: string,
  _prev: TestimonialActionState,
  formData: FormData
): Promise<TestimonialActionState> {
  const [, { t }] = await Promise.all([requireAdmin(), getAdminT()]);

  const parsed = buildTestimonialSchema(t).safeParse({
    client_name: formData.get("client_name"),
    client_designation: formData.get("client_designation") ?? "",
    content: formData.get("content"),
    client_image_url: formData.get("client_image_url") ?? "",
    rating: formData.get("rating") ?? "",
    is_published: formData.get("is_published") === "on",
    sort_order: formData.get("sort_order") ?? 0,
  });

  if (!parsed.success) {
    return {
      error:
        parsed.error.issues[0]?.message ??
        t.testimonials.validation.genericInvalid,
    };
  }

  const supabase = await createClient();
  const { data: existing } = await supabase
    .from("testimonials")
    .select("client_image_url")
    .eq("id", id)
    .maybeSingle<Pick<TestimonialRow, "client_image_url">>();

  const { error } = await supabase
    .from("testimonials")
    .update(parsed.data)
    .eq("id", id);

  if (error) {
    return { error: t.testimonials.messages.updateError };
  }

  if (
    existing?.client_image_url &&
    existing.client_image_url !== parsed.data.client_image_url
  ) {
    await cleanupUnusedMediaFile(supabase, null, existing.client_image_url);
  }

  revalidatePath("/admin/testimonials");
  revalidatePath("/");
  return { success: t.testimonials.messages.updated };
}

export async function toggleTestimonialPublishAction(
  id: string,
  nextPublished: boolean
): Promise<TestimonialActionState> {
  const [, { t }] = await Promise.all([requireAdmin(), getAdminT()]);
  const supabase = await createClient();

  const { error } = await supabase
    .from("testimonials")
    .update({ is_published: nextPublished })
    .eq("id", id);

  if (error) {
    return { error: t.testimonials.messages.statusError };
  }

  revalidatePath("/admin/testimonials");
  revalidatePath("/");
  return {
    success: nextPublished
      ? t.testimonials.messages.published
      : t.testimonials.messages.unpublished,
  };
}

export async function reorderTestimonialsAction(
  orderedIds: string[]
): Promise<TestimonialActionState> {
  const [, { t }] = await Promise.all([requireAdmin(), getAdminT()]);

  if (
    orderedIds.length === 0 ||
    new Set(orderedIds).size !== orderedIds.length ||
    !orderedIds.every((id) => UUID_RE.test(id))
  ) {
    return { error: t.testimonials.messages.reorderError };
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("admin_reorder_testimonials", {
    ordered_ids: orderedIds,
  });

  if (error) {
    return { error: t.testimonials.messages.reorderError };
  }

  revalidatePath("/admin/testimonials");
  revalidatePath("/");
  return { success: t.testimonials.messages.reordered };
}

export async function deleteTestimonialAction(
  id: string
): Promise<TestimonialActionState> {
  const [, { t }] = await Promise.all([requireAdmin(), getAdminT()]);
  const supabase = await createClient();

  const { data: existing } = await supabase
    .from("testimonials")
    .select("client_image_url")
    .eq("id", id)
    .maybeSingle<Pick<TestimonialRow, "client_image_url">>();

  const { error } = await supabase.from("testimonials").delete().eq("id", id);

  if (error) {
    return { error: t.testimonials.messages.deleteError };
  }

  if (existing?.client_image_url) {
    await cleanupUnusedMediaFile(supabase, null, existing.client_image_url);
  }

  revalidatePath("/admin/testimonials");
  revalidatePath("/");
  return { success: t.testimonials.messages.deleted };
}
