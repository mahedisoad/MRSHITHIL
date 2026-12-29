"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { getAdminT } from "@/lib/i18n/admin-server";
import type { ContactMessageStatus } from "@/types/database";

export interface MessageActionResult {
  error?: string;
  success?: string;
}

export async function updateMessageStatusAction(
  id: string,
  nextStatus: ContactMessageStatus
): Promise<MessageActionResult> {
  const [, { t }] = await Promise.all([requireAdmin(), getAdminT()]);
  const supabase = await createClient();

  const { error } = await supabase
    .from("contact_messages")
    .update({ status: nextStatus })
    .eq("id", id);

  if (error) {
    return { error: t.messages.results.updateError };
  }

  revalidatePath("/admin/messages");
  revalidatePath("/admin");

  if (nextStatus === "read") return { success: t.messages.results.markedRead };
  if (nextStatus === "unread")
    return { success: t.messages.results.markedUnread };
  return { success: t.messages.results.archived };
}

export async function deleteMessageAction(
  id: string
): Promise<MessageActionResult> {
  const [, { t }] = await Promise.all([requireAdmin(), getAdminT()]);
  const supabase = await createClient();

  const { error } = await supabase
    .from("contact_messages")
    .delete()
    .eq("id", id);

  if (error) {
    return { error: t.messages.results.deleteError };
  }

  revalidatePath("/admin/messages");
  revalidatePath("/admin");
  return { success: t.messages.results.deleted };
}
