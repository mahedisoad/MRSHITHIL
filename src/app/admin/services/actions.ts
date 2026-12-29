"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { isValidEnglishSlug } from "@/lib/utils/slug";
import { cleanupUnusedMediaFile } from "@/lib/media/cleanup";
import { getAdminT } from "@/lib/i18n/admin-server";
import type { ServiceRow } from "@/types/database";

export interface ServiceActionState {
  error?: string;
  success?: string;
}

function parseOptionalPrice(
  raw: FormDataEntryValue | null,
  invalidMsg: string
): { ok: true; value: number | null } | { ok: false; error: string } {
  const str = typeof raw === "string" ? raw.trim() : "";
  if (!str) return { ok: true, value: null };
  const num = Number(str);
  if (!Number.isFinite(num) || num < 0) {
    return { ok: false, error: invalidMsg };
  }
  return { ok: true, value: num };
}

function buildServiceSchema(t: Awaited<ReturnType<typeof getAdminT>>["t"]) {
  return z.object({
    title: z.string().trim().min(1, t.services.validation.titleRequired).max(200),
    slug: z
      .string()
      .trim()
      .min(1, t.services.validation.slugRequired)
      .max(150)
      .refine(isValidEnglishSlug, {
        message: t.services.validation.slugInvalid,
      }),
    description: z.string().trim().max(5000).default(""),
    related_category_id: z
      .string()
      .trim()
      .transform((v) => (v === "" ? null : v)),
    image_url: z
      .string()
      .trim()
      .transform((v) => (v === "" ? null : v)),
    thumb_url: z
      .string()
      .trim()
      .transform((v) => (v === "" ? null : v)),
    is_active: z.boolean().default(true),
    sort_order: z.coerce.number().int().min(0).max(9999).default(0),
  });
}

export async function createServiceAction(
  _prev: ServiceActionState,
  formData: FormData
): Promise<ServiceActionState> {
  const [, { t }] = await Promise.all([requireAdmin(), getAdminT()]);

  const priceCheck = parseOptionalPrice(
    formData.get("starting_price"),
    t.services.validation.invalidPrice
  );
  if (!priceCheck.ok) {
    return { error: priceCheck.error };
  }

  const parsed = buildServiceSchema(t).safeParse({
    title: formData.get("title"),
    slug: formData.get("slug"),
    description: formData.get("description") ?? "",
    related_category_id: formData.get("related_category_id") ?? "",
    image_url: formData.get("image_url") ?? "",
    thumb_url: formData.get("thumb_url") ?? "",
    is_active: formData.get("is_active") === "on",
    sort_order: formData.get("sort_order") ?? 0,
  });

  if (!parsed.success) {
    return {
      error:
        parsed.error.issues[0]?.message ?? t.services.validation.genericInvalid,
    };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("services").insert({
    ...parsed.data,
    starting_price: priceCheck.value,
  });

  if (error) {
    if (error.code === "23505") {
      return { error: t.services.messages.duplicateSlug };
    }
    return { error: t.services.messages.createError };
  }

  revalidatePath("/admin/services");
  revalidatePath("/services");
  revalidatePath("/");
  return { success: t.services.messages.created };
}

export async function updateServiceAction(
  serviceId: string,
  _prev: ServiceActionState,
  formData: FormData
): Promise<ServiceActionState> {
  const [, { t }] = await Promise.all([requireAdmin(), getAdminT()]);

  const priceCheck = parseOptionalPrice(
    formData.get("starting_price"),
    t.services.validation.invalidPrice
  );
  if (!priceCheck.ok) {
    return { error: priceCheck.error };
  }

  const parsed = buildServiceSchema(t).safeParse({
    title: formData.get("title"),
    slug: formData.get("slug"),
    description: formData.get("description") ?? "",
    related_category_id: formData.get("related_category_id") ?? "",
    image_url: formData.get("image_url") ?? "",
    thumb_url: formData.get("thumb_url") ?? "",
    is_active: formData.get("is_active") === "on",
    sort_order: formData.get("sort_order") ?? 0,
  });

  if (!parsed.success) {
    return {
      error:
        parsed.error.issues[0]?.message ?? t.services.validation.genericInvalid,
    };
  }

  const supabase = await createClient();
  const { data: existing } = await supabase
    .from("services")
    .select("image_url")
    .eq("id", serviceId)
    .maybeSingle<Pick<ServiceRow, "image_url">>();

  const { error } = await supabase
    .from("services")
    .update({
      ...parsed.data,
      starting_price: priceCheck.value,
    })
    .eq("id", serviceId);

  if (error) {
    if (error.code === "23505") {
      return { error: t.services.messages.duplicateSlug };
    }
    return { error: t.services.messages.updateError };
  }

  if (existing?.image_url && existing.image_url !== parsed.data.image_url) {
    await cleanupUnusedMediaFile(supabase, null, existing.image_url);
  }

  revalidatePath("/admin/services");
  revalidatePath("/services");
  revalidatePath("/");
  return { success: t.services.messages.updated };
}

export async function toggleServiceActiveAction(
  serviceId: string,
  nextActive: boolean
): Promise<ServiceActionState> {
  const [, { t }] = await Promise.all([requireAdmin(), getAdminT()]);
  const supabase = await createClient();

  const { error } = await supabase
    .from("services")
    .update({ is_active: nextActive })
    .eq("id", serviceId);

  if (error) {
    return { error: t.services.messages.statusError };
  }

  revalidatePath("/admin/services");
  revalidatePath("/services");
  revalidatePath("/");
  return {
    success: nextActive
      ? t.services.messages.activated
      : t.services.messages.deactivated,
  };
}

export async function reorderServicesAction(
  orderedIds: string[]
): Promise<ServiceActionState> {
  const [, { t }] = await Promise.all([requireAdmin(), getAdminT()]);
  const supabase = await createClient();

  const results = await Promise.all(
    orderedIds.map((id, index) =>
      supabase.from("services").update({ sort_order: index }).eq("id", id)
    )
  );

  if (results.some((r) => r.error)) {
    return { error: t.services.messages.reorderError };
  }

  revalidatePath("/admin/services");
  revalidatePath("/services");
  revalidatePath("/");
  return { success: t.services.messages.reordered };
}

export async function deleteServiceAction(
  serviceId: string
): Promise<ServiceActionState> {
  const [, { t }] = await Promise.all([requireAdmin(), getAdminT()]);
  const supabase = await createClient();

  const { data: existing } = await supabase
    .from("services")
    .select("image_url")
    .eq("id", serviceId)
    .maybeSingle<Pick<ServiceRow, "image_url">>();

  const { error } = await supabase
    .from("services")
    .delete()
    .eq("id", serviceId);

  if (error) {
    return { error: t.services.messages.deleteError };
  }

  if (existing?.image_url) {
    await cleanupUnusedMediaFile(supabase, null, existing.image_url);
  }

  revalidatePath("/admin/services");
  revalidatePath("/services");
  revalidatePath("/");
  return { success: t.services.messages.deleted };
}
