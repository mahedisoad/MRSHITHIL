"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { getAdminT } from "@/lib/i18n/admin-server";

export interface CommentActionResult {
  error?: string;
  success?: string;
}

async function getCommentMeta(
  supabase: Awaited<ReturnType<typeof createClient>>,
  commentId: string
): Promise<{
  id: string;
  rating_id: string | null;
  project_slug: string | null;
} | null> {
  const { data } = await supabase
    .from("project_comments")
    .select("id, rating_id, projects(slug)")
    .eq("id", commentId)
    .maybeSingle();

  if (!data) return null;
  const proj = data.projects as unknown as { slug?: string } | null;
  return {
    id: data.id as string,
    rating_id: (data.rating_id as string | null) ?? null,
    project_slug: proj?.slug ?? null,
  };
}

export async function approveCommentAction(
  commentId: string
): Promise<CommentActionResult> {
  const [, { t }] = await Promise.all([requireAdmin(), getAdminT()]);
  const supabase = await createClient();

  const meta = await getCommentMeta(supabase, commentId);
  if (!meta) {
    return { error: t.comments.messages.notFound };
  }

  const { error } = await supabase
    .from("project_comments")
    .update({ status: "approved" })
    .eq("id", commentId);

  if (error) {
    return { error: t.comments.messages.approveError };
  }

  if (meta.rating_id) {
    await supabase
      .from("project_ratings")
      .update({ status: "approved" })
      .eq("id", meta.rating_id);
  }

  revalidatePath("/admin/comments");
  revalidatePath("/projects");
  if (meta.project_slug) {
    revalidatePath(`/projects/${meta.project_slug}`);
  }
  return { success: t.comments.messages.approved };
}

export async function hideCommentAction(
  commentId: string
): Promise<CommentActionResult> {
  const [, { t }] = await Promise.all([requireAdmin(), getAdminT()]);
  const supabase = await createClient();

  const meta = await getCommentMeta(supabase, commentId);
  if (!meta) {
    return { error: t.comments.messages.notFound };
  }

  const { error } = await supabase
    .from("project_comments")
    .update({ status: "hidden" })
    .eq("id", commentId);

  if (error) {
    return { error: t.comments.messages.hideError };
  }

  if (meta.rating_id) {
    await supabase
      .from("project_ratings")
      .update({ status: "hidden" })
      .eq("id", meta.rating_id);
  }

  revalidatePath("/admin/comments");
  revalidatePath("/projects");
  if (meta.project_slug) {
    revalidatePath(`/projects/${meta.project_slug}`);
  }
  return { success: t.comments.messages.hidden };
}

export async function deleteCommentAction(
  commentId: string
): Promise<CommentActionResult> {
  const [, { t }] = await Promise.all([requireAdmin(), getAdminT()]);
  const supabase = await createClient();

  const meta = await getCommentMeta(supabase, commentId);
  if (!meta) {
    return { error: t.comments.messages.notFound };
  }

  const { error } = await supabase
    .from("project_comments")
    .delete()
    .eq("id", commentId);

  if (error) {
    return { error: t.comments.messages.deleteError };
  }

  if (meta.rating_id) {
    await supabase
      .from("project_ratings")
      .delete()
      .eq("id", meta.rating_id);
  }

  revalidatePath("/admin/comments");
  revalidatePath("/projects");
  if (meta.project_slug) {
    revalidatePath(`/projects/${meta.project_slug}`);
  }
  return { success: t.comments.messages.deleted };
}
