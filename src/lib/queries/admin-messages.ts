import "server-only";
import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import type { ContactMessageRow, ContactMessageStatus } from "@/types/database";

export const ADMIN_MESSAGES_PAGE_SIZE = 20;

export async function getAdminMessages(filters?: {
  status?: string;
  page?: number;
}): Promise<{
  messages: ContactMessageRow[];
  totalCount: number;
  page: number;
  totalPages: number;
}> {
  await requireAdmin();
  const supabase = await createClient();

  const statusFilter: "all" | ContactMessageStatus =
    filters?.status === "unread" ||
    filters?.status === "read" ||
    filters?.status === "archived"
      ? filters.status
      : "all";

  const page =
    typeof filters?.page === "number" &&
    Number.isFinite(filters.page) &&
    filters.page >= 1
      ? Math.floor(filters.page)
      : 1;

  const from = (page - 1) * ADMIN_MESSAGES_PAGE_SIZE;
  const to = from + ADMIN_MESSAGES_PAGE_SIZE - 1;

  let query = supabase
    .from("contact_messages")
    .select("*", { count: "exact" })
    .order("created_at", { ascending: false })
    .order("id", { ascending: false })
    .range(from, to);

  if (statusFilter !== "all") {
    query = query.eq("status", statusFilter);
  }

  const { data, count, error } = await query;
  if (error) {
    throw new Error(`Failed to load messages: ${error.message}`);
  }

  const totalCount = count ?? 0;
  const totalPages = Math.max(
    1,
    Math.ceil(totalCount / ADMIN_MESSAGES_PAGE_SIZE)
  );

  let finalRows = data as ContactMessageRow[] | null;
  let finalPage = page;

  if (totalCount > 0 && page > totalPages) {
    finalPage = totalPages;
    const clampedFrom = (finalPage - 1) * ADMIN_MESSAGES_PAGE_SIZE;
    const clampedTo = clampedFrom + ADMIN_MESSAGES_PAGE_SIZE - 1;
    let retryQuery = supabase
      .from("contact_messages")
      .select("*")
      .order("created_at", { ascending: false })
      .order("id", { ascending: false })
      .range(clampedFrom, clampedTo);

    if (statusFilter !== "all") {
      retryQuery = retryQuery.eq("status", statusFilter);
    }

    const { data: clampedData, error: clampedErr } = await retryQuery;
    if (clampedErr) {
      throw new Error(`Failed to load messages: ${clampedErr.message}`);
    }
    finalRows = clampedData as ContactMessageRow[] | null;
  }

  return {
    messages: finalRows ?? [],
    totalCount,
    page: finalPage,
    totalPages,
  };
}
