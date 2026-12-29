"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { getAdminT } from "@/lib/i18n/admin-server";

export interface CommentActionResult {
  error?: string;
  success?: string;
}

async function runModerationRpc(
  commentId: string,
  action: "approve" | "hide" | "delete"
): Promise<CommentActionResult> {
  const [, { t }] = await Promise.all([requireAdmin(), getAdminT()]);
  const supabase = await createClient();

  const { data: projectSlug, error } = await supabase.rpc(
    "admin_moderate_comment",
    {
      p_comment_id: commentId,
      p_action: action,
    }
  );

  if (error) {
    if (error.code === "P0002") {
      return { error: t.comments.messages.notFound };
    }
    if (action === "approve") return { error: t.comments.messages.approveError };
    if (action === "hide") return { error: t.comments.messages.hideError };
    return { error: t.comments.messages.deleteError };
  }

  revalidatePath("/admin/comments");
  revalidatePath("/projects");
  if (typeof projectSlug === "string" && projectSlug) {
    revalidatePath(`/projects/${projectSlug}`);
  }

  if (action === "approve") return { success: t.comments.messages.approved };
  if (action === "hide") return { success: t.comments.messages.hidden };
  return { success: t.comments.messages.deleted };
}

export async function approveCommentAction(
  commentId: string
): Promise<CommentActionResult> {
  return runModerationRpc(commentId, "approve");
}

export async function hideCommentAction(
  commentId: string
): Promise<CommentActionResult> {
  return runModerationRpc(commentId, "hide");
}

export async function deleteCommentAction(
  commentId: string
): Promise<CommentActionResult> {
  return runModerationRpc(commentId, "delete");
}
