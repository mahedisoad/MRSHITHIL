"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { isValidEnglishSlug } from "@/lib/utils/slug";
import { cleanupUnusedMediaFile } from "@/lib/media/cleanup";
import { getAdminT } from "@/lib/i18n/admin-server";
import type { ProjectImageRow, ProjectRow } from "@/types/database";

export interface ProjectActionState {
  error?: string;
  success?: string;
}

function buildProjectSchema(t: Awaited<ReturnType<typeof getAdminT>>["t"]) {
  return z.object({
    title: z.string().trim().min(1, t.projects.validation.titleRequired).max(200),
    slug: z
      .string()
      .trim()
      .min(1, t.projects.validation.slugRequired)
      .max(150)
      .refine(isValidEnglishSlug, {
        message: t.projects.validation.slugInvalid,
      }),
    category_id: z
      .string()
      .trim()
      .transform((v) => (v === "" ? null : v)),
    short_description: z.string().trim().max(400).default(""),
    description: z.string().trim().max(10000).default(""),
    location: z
      .string()
      .trim()
      .max(200)
      .transform((v) => (v === "" ? null : v)),
    design_type: z
      .string()
      .trim()
      .max(200)
      .transform((v) => (v === "" ? null : v)),
    completion_date: z
      .string()
      .trim()
      .transform((v) => (v === "" ? null : v)),
    status: z.enum(["draft", "published"]).default("draft"),
    is_featured: z.boolean().default(false),
    sort_order: z.coerce.number().int().min(0).max(9999).default(0),
    seo_title: z
      .string()
      .trim()
      .max(200)
      .transform((v) => (v === "" ? null : v)),
    seo_description: z
      .string()
      .trim()
      .max(400)
      .transform((v) => (v === "" ? null : v)),
  });
}

function parseDetailsJson(raw: FormDataEntryValue | null): Record<string, string> {
  if (typeof raw !== "string" || !raw.trim()) return {};
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return {};
    }
    const clean: Record<string, string> = {};
    for (const [k, v] of Object.entries(parsed)) {
      const key = String(k).trim();
      const val = String(v ?? "").trim();
      if (key && val) {
        clean[key.slice(0, 80)] = val.slice(0, 200);
      }
    }
    return clean;
  } catch {
    return {};
  }
}

export async function createProjectAction(
  _prev: ProjectActionState,
  formData: FormData
): Promise<ProjectActionState> {
  const [, { t }] = await Promise.all([requireAdmin(), getAdminT()]);

  const parsed = buildProjectSchema(t).safeParse({
    title: formData.get("title"),
    slug: formData.get("slug"),
    category_id: formData.get("category_id") ?? "",
    short_description: formData.get("short_description") ?? "",
    description: formData.get("description") ?? "",
    location: formData.get("location") ?? "",
    design_type: formData.get("design_type") ?? "",
    completion_date: formData.get("completion_date") ?? "",
    status: formData.get("status") === "published" ? "published" : "draft",
    is_featured: formData.get("is_featured") === "on",
    sort_order: formData.get("sort_order") ?? 0,
    seo_title: formData.get("seo_title") ?? "",
    seo_description: formData.get("seo_description") ?? "",
  });

  if (!parsed.success) {
    return {
      error:
        parsed.error.issues[0]?.message ?? t.projects.validation.genericInvalid,
    };
  }

  const details = parseDetailsJson(formData.get("details_json"));
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("projects")
    .insert({
      ...parsed.data,
      details,
      published_at:
        parsed.data.status === "published" ? new Date().toISOString() : null,
    })
    .select("id")
    .single<{ id: string }>();

  if (error || !data) {
    if (error?.code === "23505") {
      return { error: t.projects.messages.duplicateSlug };
    }
    return { error: t.projects.messages.createError };
  }

  revalidatePath("/admin/projects");
  revalidatePath("/projects");
  revalidatePath("/");
  redirect(`/admin/projects/${data.id}?created=1`);
}

export async function updateProjectAction(
  projectId: string,
  _prev: ProjectActionState,
  formData: FormData
): Promise<ProjectActionState> {
  const [, { t }] = await Promise.all([requireAdmin(), getAdminT()]);

  const parsed = buildProjectSchema(t).safeParse({
    title: formData.get("title"),
    slug: formData.get("slug"),
    category_id: formData.get("category_id") ?? "",
    short_description: formData.get("short_description") ?? "",
    description: formData.get("description") ?? "",
    location: formData.get("location") ?? "",
    design_type: formData.get("design_type") ?? "",
    completion_date: formData.get("completion_date") ?? "",
    status: formData.get("status") === "published" ? "published" : "draft",
    is_featured: formData.get("is_featured") === "on",
    sort_order: formData.get("sort_order") ?? 0,
    seo_title: formData.get("seo_title") ?? "",
    seo_description: formData.get("seo_description") ?? "",
  });

  if (!parsed.success) {
    return {
      error:
        parsed.error.issues[0]?.message ?? t.projects.validation.genericInvalid,
    };
  }

  const details = parseDetailsJson(formData.get("details_json"));
  const supabase = await createClient();

  const { data: existing } = await supabase
    .from("projects")
    .select("published_at, slug")
    .eq("id", projectId)
    .maybeSingle<Pick<ProjectRow, "published_at" | "slug">>();

  const publishedAt =
    parsed.data.status === "published"
      ? existing?.published_at ?? new Date().toISOString()
      : existing?.published_at ?? null;

  const { error } = await supabase
    .from("projects")
    .update({
      ...parsed.data,
      details,
      published_at: publishedAt,
    })
    .eq("id", projectId);

  if (error) {
    if (error.code === "23505") {
      return { error: t.projects.messages.duplicateSlug };
    }
    return { error: t.projects.messages.updateError };
  }

  revalidatePath("/admin/projects");
  revalidatePath(`/admin/projects/${projectId}`);
  revalidatePath("/projects");
  revalidatePath(`/projects/${parsed.data.slug}`);
  if (existing?.slug && existing.slug !== parsed.data.slug) {
    revalidatePath(`/projects/${existing.slug}`);
  }
  revalidatePath("/");

  if (parsed.data.is_featured && parsed.data.status === "draft") {
    return { success: t.projects.messages.updatedFeaturedDraft };
  }

  return { success: t.projects.messages.updated };
}

export async function toggleProjectPublishAction(
  projectId: string,
  nextStatus: "draft" | "published"
): Promise<ProjectActionState> {
  const [, { t }] = await Promise.all([requireAdmin(), getAdminT()]);
  const supabase = await createClient();

  const { data: existing } = await supabase
    .from("projects")
    .select("slug, published_at")
    .eq("id", projectId)
    .maybeSingle<Pick<ProjectRow, "slug" | "published_at">>();

  const { error } = await supabase
    .from("projects")
    .update({
      status: nextStatus,
      published_at:
        nextStatus === "published"
          ? existing?.published_at ?? new Date().toISOString()
          : existing?.published_at ?? null,
    })
    .eq("id", projectId);

  if (error) {
    return { error: t.projects.messages.statusError };
  }

  revalidatePath("/admin/projects");
  revalidatePath("/projects");
  if (existing?.slug) {
    revalidatePath(`/projects/${existing.slug}`);
  }
  revalidatePath("/");
  return {
    success:
      nextStatus === "published"
        ? t.projects.messages.publishedToast
        : t.projects.messages.draftedToast,
  };
}

export async function toggleProjectFeaturedAction(
  projectId: string,
  nextFeatured: boolean
): Promise<ProjectActionState> {
  const [, { t }] = await Promise.all([requireAdmin(), getAdminT()]);
  const supabase = await createClient();

  const { data: project, error } = await supabase
    .from("projects")
    .update({ is_featured: nextFeatured })
    .eq("id", projectId)
    .select("status")
    .single<Pick<ProjectRow, "status">>();

  if (error || !project) {
    return { error: t.projects.messages.featuredError };
  }

  revalidatePath("/admin/projects");
  revalidatePath("/projects");
  revalidatePath("/");

  if (nextFeatured && project.status === "draft") {
    return { success: t.projects.messages.featuredDraftToast };
  }

  return {
    success: nextFeatured
      ? t.projects.messages.featuredPublishedToast
      : t.projects.messages.unfeaturedToast,
  };
}

export async function deleteProjectAction(
  projectId: string
): Promise<ProjectActionState> {
  const [, { t }] = await Promise.all([requireAdmin(), getAdminT()]);
  const supabase = await createClient();

  const [{ data: project }, { data: images }] = await Promise.all([
    supabase
      .from("projects")
      .select("slug, cover_image_url")
      .eq("id", projectId)
      .maybeSingle<Pick<ProjectRow, "slug" | "cover_image_url">>(),
    supabase
      .from("project_images")
      .select("media_file_id, image_url")
      .eq("project_id", projectId),
  ]);

  const { error } = await supabase
    .from("projects")
    .delete()
    .eq("id", projectId);

  if (error) {
    return { error: t.projects.messages.deleteError };
  }

  await Promise.all([
    ...(images ?? []).map((img) =>
      cleanupUnusedMediaFile(
        supabase,
        img.media_file_id as string | null,
        img.image_url as string | null
      )
    ),
    project?.cover_image_url
      ? cleanupUnusedMediaFile(supabase, null, project.cover_image_url)
      : Promise.resolve(),
  ]);

  revalidatePath("/admin/projects");
  revalidatePath("/projects");
  if (project?.slug) {
    revalidatePath(`/projects/${project.slug}`);
  }
  revalidatePath("/");
  return { success: t.projects.messages.deleted };
}

export async function attachProjectImageAction(input: {
  projectId: string;
  mediaFileId: string;
  imageUrl: string;
  thumbUrl: string | null;
  altText: string;
}): Promise<{ error?: string; image?: ProjectImageRow }> {
  const [, { t }] = await Promise.all([requireAdmin(), getAdminT()]);
  const supabase = await createClient();

  const [{ count }, { data: project }] = await Promise.all([
    supabase
      .from("project_images")
      .select("id", { count: "exact", head: true })
      .eq("project_id", input.projectId),
    supabase
      .from("projects")
      .select("cover_image_url, slug")
      .eq("id", input.projectId)
      .maybeSingle<Pick<ProjectRow, "cover_image_url" | "slug">>(),
  ]);

  const isFirstCover = !project?.cover_image_url && (count ?? 0) === 0;

  const { data: inserted, error } = await supabase
    .from("project_images")
    .insert({
      project_id: input.projectId,
      media_file_id: input.mediaFileId,
      image_url: input.imageUrl,
      thumb_url: input.thumbUrl,
      alt_text: input.altText.slice(0, 200),
      is_cover: isFirstCover,
      sort_order: count ?? 0,
    })
    .select("*")
    .single<ProjectImageRow>();

  if (error || !inserted) {
    return { error: t.projects.messages.attachError };
  }

  if (isFirstCover) {
    await supabase
      .from("projects")
      .update({
        cover_image_url: input.imageUrl,
        cover_thumb_url: input.thumbUrl,
      })
      .eq("id", input.projectId);
  }

  revalidatePath(`/admin/projects/${input.projectId}`);
  revalidatePath("/projects");
  if (project?.slug) {
    revalidatePath(`/projects/${project.slug}`);
  }
  revalidatePath("/");

  return { image: inserted };
}

export async function setProjectCoverImageAction(
  projectId: string,
  imageId: string
): Promise<ProjectActionState> {
  const [, { t }] = await Promise.all([requireAdmin(), getAdminT()]);
  const supabase = await createClient();

  const { data: img } = await supabase
    .from("project_images")
    .select("id, image_url, thumb_url")
    .eq("id", imageId)
    .eq("project_id", projectId)
    .maybeSingle<Pick<ProjectImageRow, "id" | "image_url" | "thumb_url">>();

  if (!img) {
    return { error: t.projects.messages.imageNotFound };
  }

  await supabase
    .from("project_images")
    .update({ is_cover: false })
    .eq("project_id", projectId);

  await supabase
    .from("project_images")
    .update({ is_cover: true })
    .eq("id", imageId)
    .eq("project_id", projectId);

  await supabase
    .from("projects")
    .update({
      cover_image_url: img.image_url,
      cover_thumb_url: img.thumb_url,
    })
    .eq("id", projectId);

  revalidatePath(`/admin/projects/${projectId}`);
  revalidatePath("/projects");
  revalidatePath("/");
  return { success: t.projects.messages.coverSet };
}

export async function reorderProjectImagesAction(
  projectId: string,
  orderedIds: string[]
): Promise<ProjectActionState> {
  const [, { t }] = await Promise.all([requireAdmin(), getAdminT()]);
  const supabase = await createClient();

  await Promise.all(
    orderedIds.map((id, index) =>
      supabase
        .from("project_images")
        .update({ sort_order: index })
        .eq("id", id)
        .eq("project_id", projectId)
    )
  );

  revalidatePath(`/admin/projects/${projectId}`);
  revalidatePath("/projects");
  return { success: t.projects.messages.reordered };
}

export async function updateProjectImageAltAction(
  projectId: string,
  imageId: string,
  altText: string
): Promise<ProjectActionState> {
  const [, { t }] = await Promise.all([requireAdmin(), getAdminT()]);
  const supabase = await createClient();

  const { error } = await supabase
    .from("project_images")
    .update({ alt_text: altText.trim().slice(0, 200) })
    .eq("id", imageId)
    .eq("project_id", projectId);

  if (error) {
    return { error: t.projects.messages.altError };
  }

  revalidatePath(`/admin/projects/${projectId}`);
  return { success: t.projects.messages.altUpdated };
}

export async function deleteProjectImageAction(
  projectId: string,
  imageId: string
): Promise<ProjectActionState> {
  const [, { t }] = await Promise.all([requireAdmin(), getAdminT()]);
  const supabase = await createClient();

  const { data: target } = await supabase
    .from("project_images")
    .select("*")
    .eq("id", imageId)
    .eq("project_id", projectId)
    .maybeSingle<ProjectImageRow>();

  if (!target) {
    return { error: t.projects.messages.imageNotFound };
  }

  const { error } = await supabase
    .from("project_images")
    .delete()
    .eq("id", imageId)
    .eq("project_id", projectId);

  if (error) {
    return { error: t.projects.messages.imageDeleteError };
  }

  if (target.is_cover) {
    const { data: nextImg } = await supabase
      .from("project_images")
      .select("*")
      .eq("project_id", projectId)
      .order("sort_order", { ascending: true })
      .limit(1)
      .maybeSingle<ProjectImageRow>();

    if (nextImg) {
      await supabase
        .from("project_images")
        .update({ is_cover: true })
        .eq("id", nextImg.id);

      await supabase
        .from("projects")
        .update({
          cover_image_url: nextImg.image_url,
          cover_thumb_url: nextImg.thumb_url,
        })
        .eq("id", projectId);
    } else {
      await supabase
        .from("projects")
        .update({
          cover_image_url: null,
          cover_thumb_url: null,
        })
        .eq("id", projectId);
    }
  }

  await cleanupUnusedMediaFile(
    supabase,
    target.media_file_id,
    target.image_url
  );

  revalidatePath(`/admin/projects/${projectId}`);
  revalidatePath("/projects");
  revalidatePath("/");
  return { success: t.projects.messages.imageDeleted };
}
