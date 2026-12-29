"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { cleanupUnusedMediaFile } from "@/lib/media/cleanup";
import { getAdminT } from "@/lib/i18n/admin-server";
import type { HomepageSectionConfig, SocialLinkItem } from "@/types/database";

export interface SettingsActionState {
  error?: string;
  success?: string;
}

const HEX_COLOR_RE = /^#[0-9a-fA-F]{6}$/;
const WHATSAPP_PHONE_RE = /^\+?[0-9][0-9\s-]{6,20}$/;

const DEFAULT_NAV_LABELS: Record<string, string> = {
  home: "হোম",
  projects: "প্রজেক্ট",
  services: "সেবা",
  pricing: "মূল্য তালিকা",
  about: "আমার সম্পর্কে",
  contact: "যোগাযোগ",
};

const SECTION_KEYS: HomepageSectionConfig["key"][] = [
  "hero",
  "projects",
  "services",
  "pricing",
  "about",
  "testimonials",
  "contact_cta",
];

function isHttpsUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return parsed.protocol === "https:";
  } catch {
    return false;
  }
}

function optionalHttpsUrl(message: string) {
  return z
    .string()
    .trim()
    .max(1000)
    .refine((v) => v === "" || isHttpsUrl(v), { message })
    .transform((v) => (v === "" ? null : v));
}

function revalidateAllPublic() {
  revalidatePath("/", "layout");
  revalidatePath("/");
  revalidatePath("/about");
  revalidatePath("/projects");
  revalidatePath("/services");
  revalidatePath("/pricing");
  revalidatePath("/contact");
  revalidatePath("/admin/settings");
}

export async function saveBrandSettingsAction(
  payload: {
    site_name: string;
    owner_name: string;
    logo_url: string | null;
    favicon_url: string | null;
  }
): Promise<SettingsActionState> {
  const [, { t }] = await Promise.all([requireAdmin(), getAdminT()]);

  const schema = z.object({
    site_name: z.string().trim().min(1, t.settings.validation.genericInvalid).max(160),
    owner_name: z.string().trim().min(1, t.settings.validation.genericInvalid).max(160),
    logo_url: z.string().trim().max(1000).nullable(),
    favicon_url: z.string().trim().max(1000).nullable(),
  });

  const parsed = schema.safeParse({
    site_name: payload.site_name,
    owner_name: payload.owner_name,
    logo_url: payload.logo_url?.trim() || null,
    favicon_url: payload.favicon_url?.trim() || null,
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? t.settings.validation.genericInvalid };
  }

  const supabase = await createClient();
  const { data: existing } = await supabase
    .from("site_settings")
    .select("logo_url, favicon_url")
    .eq("id", 1)
    .maybeSingle();

  const { error } = await supabase
    .from("site_settings")
    .update(parsed.data)
    .eq("id", 1);

  if (error) return { error: t.settings.messages.saveError };

  if (existing?.logo_url && existing.logo_url !== parsed.data.logo_url) {
    await cleanupUnusedMediaFile(supabase, null, existing.logo_url);
  }
  if (existing?.favicon_url && existing.favicon_url !== parsed.data.favicon_url) {
    await cleanupUnusedMediaFile(supabase, null, existing.favicon_url);
  }

  revalidateAllPublic();
  return { success: t.settings.messages.saved };
}

export async function saveHeroSettingsAction(payload: {
  hero_heading: string;
  hero_description: string;
  hero_image_url: string | null;
  experience_text: string;
  headline: string;
}): Promise<SettingsActionState> {
  const [, { t }] = await Promise.all([requireAdmin(), getAdminT()]);

  const schema = z.object({
    hero_heading: z.string().trim().max(300),
    hero_description: z.string().trim().max(1200),
    hero_image_url: z.string().trim().max(1000).nullable(),
    experience_text: z.string().trim().max(160),
    headline: z.string().trim().max(240),
  });

  const parsed = schema.safeParse({
    ...payload,
    hero_image_url: payload.hero_image_url?.trim() || null,
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? t.settings.validation.genericInvalid };
  }

  const supabase = await createClient();
  const { data: existing } = await supabase
    .from("site_settings")
    .select("hero_image_url")
    .eq("id", 1)
    .maybeSingle();

  const { error } = await supabase
    .from("site_settings")
    .update(parsed.data)
    .eq("id", 1);

  if (error) return { error: t.settings.messages.saveError };

  if (existing?.hero_image_url && existing.hero_image_url !== parsed.data.hero_image_url) {
    await cleanupUnusedMediaFile(supabase, null, existing.hero_image_url);
  }

  revalidateAllPublic();
  return { success: t.settings.messages.saved };
}

export async function saveAboutSettingsAction(payload: {
  about_bio: string;
  about_background: string;
  about_approach: string;
  skills: string[];
  location: string;
  availability: string;
  profile_image_url: string | null;
}): Promise<SettingsActionState> {
  const [, { t }] = await Promise.all([requireAdmin(), getAdminT()]);

  const schema = z.object({
    about_bio: z.string().trim().max(4000),
    about_background: z.string().trim().max(4000),
    about_approach: z.string().trim().max(4000),
    skills: z.array(z.string().trim().min(1).max(120)).max(50),
    location: z.string().trim().max(200),
    availability: z.string().trim().max(200),
    profile_image_url: z.string().trim().max(1000).nullable(),
  });

  const parsed = schema.safeParse({
    ...payload,
    skills: payload.skills.map((s) => s.trim()).filter(Boolean),
    profile_image_url: payload.profile_image_url?.trim() || null,
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? t.settings.validation.genericInvalid };
  }

  const supabase = await createClient();
  const { data: existing } = await supabase
    .from("site_settings")
    .select("profile_image_url")
    .eq("id", 1)
    .maybeSingle();

  const { error } = await supabase
    .from("site_settings")
    .update(parsed.data)
    .eq("id", 1);

  if (error) return { error: t.settings.messages.saveError };

  if (existing?.profile_image_url && existing.profile_image_url !== parsed.data.profile_image_url) {
    await cleanupUnusedMediaFile(supabase, null, existing.profile_image_url);
  }

  revalidateAllPublic();
  return { success: t.settings.messages.saved };
}

export async function saveContactSettingsAction(payload: {
  email: string;
  phone: string;
  whatsapp_number: string;
  behance_url: string;
  fiverr_url: string;
  social_links: SocialLinkItem[];
}): Promise<SettingsActionState> {
  const [, { t }] = await Promise.all([requireAdmin(), getAdminT()]);

  const socialItemSchema = z.object({
    label: z.string().trim().min(1, t.settings.validation.genericInvalid).max(80),
    url: z
      .string()
      .trim()
      .max(1000)
      .refine((v) => isHttpsUrl(v), { message: t.settings.validation.httpsOnly }),
  });

  const schema = z.object({
    email: z
      .string()
      .trim()
      .max(160)
      .refine((v) => v === "" || z.string().email().safeParse(v).success, {
        message: t.settings.validation.invalidEmail,
      })
      .transform((v) => (v === "" ? null : v)),
    phone: z
      .string()
      .trim()
      .max(40)
      .transform((v) => (v === "" ? null : v)),
    whatsapp_number: z
      .string()
      .trim()
      .max(30)
      .refine((v) => v === "" || WHATSAPP_PHONE_RE.test(v), {
        message: t.settings.validation.invalidWhatsapp,
      })
      .transform((v) => (v === "" ? null : v.replace(/[\s-]/g, ""))),
    behance_url: optionalHttpsUrl(t.settings.validation.httpsOnly),
    fiverr_url: optionalHttpsUrl(t.settings.validation.httpsOnly),
    social_links: z.array(socialItemSchema).max(20),
  });

  const cleanedSocial = payload.social_links.filter(
    (item) => item.label.trim() !== "" || item.url.trim() !== ""
  );

  const parsed = schema.safeParse({
    email: payload.email,
    phone: payload.phone,
    whatsapp_number: payload.whatsapp_number,
    behance_url: payload.behance_url,
    fiverr_url: payload.fiverr_url,
    social_links: cleanedSocial,
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? t.settings.validation.genericInvalid };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("site_settings")
    .update(parsed.data)
    .eq("id", 1);

  if (error) return { error: t.settings.messages.saveError };

  revalidateAllPublic();
  return { success: t.settings.messages.saved };
}

export async function saveNavLabelsAction(
  labels: Record<string, string>
): Promise<SettingsActionState> {
  const [, { t }] = await Promise.all([requireAdmin(), getAdminT()]);

  const normalized: Record<string, string> = {};
  for (const [key, fallback] of Object.entries(DEFAULT_NAV_LABELS)) {
    const raw = (labels[key] ?? "").trim();
    if (raw.length > 40) {
      return { error: t.settings.validation.genericInvalid };
    }
    normalized[key] = raw === "" ? fallback : raw;
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("site_settings")
    .update({ nav_labels: normalized })
    .eq("id", 1);

  if (error) return { error: t.settings.messages.saveError };

  revalidateAllPublic();
  return { success: t.settings.messages.saved };
}

export async function saveHomepageSectionsAction(
  sections: HomepageSectionConfig[]
): Promise<SettingsActionState> {
  const [, { t }] = await Promise.all([requireAdmin(), getAdminT()]);

  const allowedKeys = new Set(SECTION_KEYS);
  const byKey = new Map<HomepageSectionConfig["key"], boolean>();
  for (const s of sections) {
    if (allowedKeys.has(s.key)) {
      byKey.set(s.key, Boolean(s.enabled));
    }
  }

  const normalized: HomepageSectionConfig[] = SECTION_KEYS.map((key) => ({
    key,
    enabled: byKey.has(key) ? Boolean(byKey.get(key)) : true,
  }));

  const supabase = await createClient();
  const { error } = await supabase
    .from("site_settings")
    .update({ homepage_sections: normalized })
    .eq("id", 1);

  if (error) return { error: t.settings.messages.saveError };

  revalidateAllPublic();
  return { success: t.settings.messages.saved };
}

export async function saveFooterSeoSettingsAction(payload: {
  footer_text: string;
  copyright_text: string;
  seo_title: string;
  seo_description: string;
}): Promise<SettingsActionState> {
  const [, { t }] = await Promise.all([requireAdmin(), getAdminT()]);

  const schema = z.object({
    footer_text: z.string().trim().max(1000),
    copyright_text: z.string().trim().max(300),
    seo_title: z.string().trim().max(160),
    seo_description: z.string().trim().max(500),
  });

  const parsed = schema.safeParse(payload);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? t.settings.validation.genericInvalid };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("site_settings")
    .update(parsed.data)
    .eq("id", 1);

  if (error) return { error: t.settings.messages.saveError };

  revalidateAllPublic();
  return { success: t.settings.messages.saved };
}

export async function saveThemeColorsAction(payload: {
  primary: string;
  accent: string;
  dark: string;
  muted: string;
}): Promise<SettingsActionState> {
  const [, { t }] = await Promise.all([requireAdmin(), getAdminT()]);

  const hexField = z
    .string()
    .trim()
    .refine((v) => HEX_COLOR_RE.test(v), {
      message: t.settings.validation.invalidHex,
    });

  const parsed = z
    .object({
      primary: hexField,
      accent: hexField,
      dark: hexField,
      muted: hexField,
    })
    .safeParse(payload);

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? t.settings.validation.invalidHex };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("site_settings")
    .update({ theme_colors: parsed.data })
    .eq("id", 1);

  if (error) return { error: t.settings.messages.saveError };

  revalidateAllPublic();
  return { success: t.settings.messages.saved };
}
