"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { cleanupUnusedMediaFile } from "@/lib/media/cleanup";
import { getAdminT } from "@/lib/i18n/admin-server";
import type { PricingPackageRow } from "@/types/database";

export interface PricingActionState {
  error?: string;
  success?: string;
}

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function parseRequiredPrice(
  raw: FormDataEntryValue | null,
  invalidMsg: string
): { ok: true; value: number } | { ok: false; error: string } {
  const str = typeof raw === "string" ? raw.trim() : "";
  if (!str) return { ok: false, error: invalidMsg };
  const num = Number(str);
  if (!Number.isFinite(num) || num < 0) {
    return { ok: false, error: invalidMsg };
  }
  return { ok: true, value: num };
}

function parseFeaturesJson(raw: FormDataEntryValue | null): string[] {
  if (typeof raw !== "string" || !raw.trim()) return [];
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .map((item) => String(item ?? "").trim())
      .filter(Boolean)
      .map((item) => item.slice(0, 200));
  } catch {
    return [];
  }
}

function buildPricingSchema(t: Awaited<ReturnType<typeof getAdminT>>["t"]) {
  return z.object({
    name: z.string().trim().min(1, t.pricing.validation.nameRequired).max(150),
    short_description: z.string().trim().max(400).default(""),
    revisions: z.string().trim().max(100).default(""),
    delivery_time: z.string().trim().max(100).default(""),
    image_url: z
      .string()
      .trim()
      .transform((v) => (v === "" ? null : v)),
    thumb_url: z
      .string()
      .trim()
      .transform((v) => (v === "" ? null : v)),
    is_featured: z.boolean().default(false),
    is_active: z.boolean().default(true),
    sort_order: z.coerce.number().int().min(0).max(9999).default(0),
  });
}

export async function createPricingAction(
  _prev: PricingActionState,
  formData: FormData
): Promise<PricingActionState> {
  const [, { t }] = await Promise.all([requireAdmin(), getAdminT()]);

  const priceCheck = parseRequiredPrice(
    formData.get("price_bdt"),
    t.pricing.validation.invalidPrice
  );
  if (!priceCheck.ok) {
    return { error: priceCheck.error };
  }

  const parsed = buildPricingSchema(t).safeParse({
    name: formData.get("name"),
    short_description: formData.get("short_description") ?? "",
    revisions: formData.get("revisions") ?? "",
    delivery_time: formData.get("delivery_time") ?? "",
    image_url: formData.get("image_url") ?? "",
    thumb_url: formData.get("thumb_url") ?? "",
    is_featured: formData.get("is_featured") === "on",
    is_active: formData.get("is_active") === "on",
    sort_order: formData.get("sort_order") ?? 0,
  });

  if (!parsed.success) {
    return {
      error:
        parsed.error.issues[0]?.message ?? t.pricing.validation.genericInvalid,
    };
  }

  const features = parseFeaturesJson(formData.get("features_json"));
  const supabase = await createClient();

  // Insert with is_featured=false first, then atomically swap featured via RPC
  // so a failed swap never leaves multiple packages featured or clears existing.
  const { data: inserted, error } = await supabase
    .from("pricing_packages")
    .insert({
      ...parsed.data,
      is_featured: false,
      price_bdt: priceCheck.value,
      features,
    })
    .select("id")
    .single<{ id: string }>();

  if (error || !inserted) {
    return { error: t.pricing.messages.createError };
  }

  if (parsed.data.is_featured) {
    const { error: featError } = await supabase.rpc(
      "admin_set_featured_pricing_package",
      { target_id: inserted.id }
    );
    if (featError) {
      revalidatePath("/admin/pricing");
      return { error: t.pricing.messages.featuredError };
    }
  }

  revalidatePath("/admin/pricing");
  revalidatePath("/pricing");
  revalidatePath("/");
  return { success: t.pricing.messages.created };
}

export async function updatePricingAction(
  packageId: string,
  _prev: PricingActionState,
  formData: FormData
): Promise<PricingActionState> {
  const [, { t }] = await Promise.all([requireAdmin(), getAdminT()]);

  const priceCheck = parseRequiredPrice(
    formData.get("price_bdt"),
    t.pricing.validation.invalidPrice
  );
  if (!priceCheck.ok) {
    return { error: priceCheck.error };
  }

  const parsed = buildPricingSchema(t).safeParse({
    name: formData.get("name"),
    short_description: formData.get("short_description") ?? "",
    revisions: formData.get("revisions") ?? "",
    delivery_time: formData.get("delivery_time") ?? "",
    image_url: formData.get("image_url") ?? "",
    thumb_url: formData.get("thumb_url") ?? "",
    is_featured: formData.get("is_featured") === "on",
    is_active: formData.get("is_active") === "on",
    sort_order: formData.get("sort_order") ?? 0,
  });

  if (!parsed.success) {
    return {
      error:
        parsed.error.issues[0]?.message ?? t.pricing.validation.genericInvalid,
    };
  }

  const features = parseFeaturesJson(formData.get("features_json"));
  const supabase = await createClient();

  const { data: existing } = await supabase
    .from("pricing_packages")
    .select("image_url, is_featured")
    .eq("id", packageId)
    .maybeSingle<Pick<PricingPackageRow, "image_url" | "is_featured">>();

  const { is_featured: wantFeatured, ...nonFeaturedFields } = parsed.data;

  const { error } = await supabase
    .from("pricing_packages")
    .update({
      ...nonFeaturedFields,
      ...(wantFeatured ? {} : { is_featured: false }),
      price_bdt: priceCheck.value,
      features,
    })
    .eq("id", packageId);

  if (error) {
    return { error: t.pricing.messages.updateError };
  }

  if (wantFeatured && !existing?.is_featured) {
    const { error: featError } = await supabase.rpc(
      "admin_set_featured_pricing_package",
      { target_id: packageId }
    );
    if (featError) {
      revalidatePath("/admin/pricing");
      return { error: t.pricing.messages.featuredError };
    }
  }

  if (existing?.image_url && existing.image_url !== parsed.data.image_url) {
    await cleanupUnusedMediaFile(supabase, null, existing.image_url);
  }

  revalidatePath("/admin/pricing");
  revalidatePath("/pricing");
  revalidatePath("/");
  return { success: t.pricing.messages.updated };
}

export async function togglePricingActiveAction(
  packageId: string,
  nextActive: boolean
): Promise<PricingActionState> {
  const [, { t }] = await Promise.all([requireAdmin(), getAdminT()]);
  const supabase = await createClient();

  const { error } = await supabase
    .from("pricing_packages")
    .update({ is_active: nextActive })
    .eq("id", packageId);

  if (error) {
    return { error: t.pricing.messages.statusError };
  }

  revalidatePath("/admin/pricing");
  revalidatePath("/pricing");
  revalidatePath("/");
  return {
    success: nextActive
      ? t.pricing.messages.activated
      : t.pricing.messages.deactivated,
  };
}

export async function togglePricingFeaturedAction(
  packageId: string,
  nextFeatured: boolean
): Promise<PricingActionState> {
  const [, { t }] = await Promise.all([requireAdmin(), getAdminT()]);
  const supabase = await createClient();

  if (nextFeatured) {
    const { data: isActive, error: rpcError } = await supabase.rpc(
      "admin_set_featured_pricing_package",
      { target_id: packageId }
    );

    if (rpcError) {
      return { error: t.pricing.messages.featuredError };
    }

    revalidatePath("/admin/pricing");
    revalidatePath("/pricing");
    revalidatePath("/");

    return {
      success: isActive
        ? t.pricing.messages.featuredSet
        : t.pricing.messages.featuredSetInactive,
    };
  }

  const { error } = await supabase
    .from("pricing_packages")
    .update({ is_featured: false })
    .eq("id", packageId);

  if (error) {
    return { error: t.pricing.messages.featuredError };
  }

  revalidatePath("/admin/pricing");
  revalidatePath("/pricing");
  revalidatePath("/");
  return { success: t.pricing.messages.featuredRemoved };
}

export async function reorderPricingAction(
  orderedIds: string[]
): Promise<PricingActionState> {
  const [, { t }] = await Promise.all([requireAdmin(), getAdminT()]);

  if (
    orderedIds.length === 0 ||
    new Set(orderedIds).size !== orderedIds.length ||
    !orderedIds.every((id) => UUID_RE.test(id))
  ) {
    return { error: t.pricing.messages.reorderError };
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("admin_reorder_pricing_packages", {
    ordered_ids: orderedIds,
  });

  if (error) {
    return { error: t.pricing.messages.reorderError };
  }

  revalidatePath("/admin/pricing");
  revalidatePath("/pricing");
  revalidatePath("/");
  return { success: t.pricing.messages.reordered };
}

export async function deletePricingAction(
  packageId: string
): Promise<PricingActionState> {
  const [, { t }] = await Promise.all([requireAdmin(), getAdminT()]);
  const supabase = await createClient();

  const { data: existing } = await supabase
    .from("pricing_packages")
    .select("image_url")
    .eq("id", packageId)
    .maybeSingle<Pick<PricingPackageRow, "image_url">>();

  const { error } = await supabase
    .from("pricing_packages")
    .delete()
    .eq("id", packageId);

  if (error) {
    return { error: t.pricing.messages.deleteError };
  }

  if (existing?.image_url) {
    await cleanupUnusedMediaFile(supabase, null, existing.image_url);
  }

  revalidatePath("/admin/pricing");
  revalidatePath("/pricing");
  revalidatePath("/");
  return { success: t.pricing.messages.deleted };
}
