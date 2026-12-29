import "server-only";
import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import type { ModerationStatus } from "@/types/database";

export const ADMIN_COMMENTS_PAGE_SIZE = 25;

export interface AdminCommentItem {
  id: string;
  project_id: string;
  project_title: string;
  project_slug: string;
  rating_id: string | null;
  rating: number | null;
  author_name: string;
  comment: string;
  status: ModerationStatus;
  created_at: string;
}

interface JoinedCommentRow {
  id: string;
  project_id: string;
  rating_id: string | null;
  author_name: string;
  comment: string;
  status: ModerationStatus;
  created_at: string;
  projects: { title: string; slug: string } | null;
  project_ratings: { rating: number } | null;
}

export async function getAdminComments(filters?: {
  status?: string;
  projectId?: string;
  page?: number;
}): Promise<{
  comments: AdminCommentItem[];
  totalCount: number;
  page: number;
  totalPages: number;
  projects: Array<{ id: string; title: string }>;
}> {
  await requireAdmin();
  const supabase = await createClient();

  const statusFilter =
    filters?.status === "pending" ||
    filters?.status === "approved" ||
    filters?.status === "hidden"
      ? filters.status
      : "all";

  const projectFilter =
    filters?.projectId && filters.projectId !== "all"
      ? filters.projectId
      : "all";

  const page =
    typeof filters?.page === "number" &&
    Number.isFinite(filters.page) &&
    filters.page >= 1
      ? Math.floor(filters.page)
      : 1;

  const from = (page - 1) * ADMIN_COMMENTS_PAGE_SIZE;
  const to = from + ADMIN_COMMENTS_PAGE_SIZE - 1;

  let commentsQuery = supabase
    .from("project_comments")
    .select(
      "id, project_id, rating_id, author_name, comment, status, created_at, projects(title, slug), project_ratings(rating)",
      { count: "exact" }
    )
    .order("created_at", { ascending: false })
    .order("id", { ascending: false })
    .range(from, to);

  if (statusFilter !== "all") {
    commentsQuery = commentsQuery.eq("status", statusFilter);
  }
  if (projectFilter !== "all") {
    commentsQuery = commentsQuery.eq("project_id", projectFilter);
  }

  const [
    { data: rows, count, error: commentsError },
    { data: projects, error: projectsError },
  ] = await Promise.all([
    commentsQuery,
    supabase
      .from("projects")
      .select("id, title")
      .order("title", { ascending: true }),
  ]);

  if (commentsError) {
    throw new Error(`Failed to load comments: ${commentsError.message}`);
  }
  if (projectsError) {
    throw new Error(`Failed to load projects: ${projectsError.message}`);
  }

  const totalCount = count ?? 0;
  const totalPages = Math.max(1, Math.ceil(totalCount / ADMIN_COMMENTS_PAGE_SIZE));

  let finalRows = rows;
  let finalPage = page;

  // Recover cleanly if moderation removed the current last page
  if (totalCount > 0 && page > totalPages) {
    finalPage = totalPages;
    const clampedFrom = (finalPage - 1) * ADMIN_COMMENTS_PAGE_SIZE;
    const clampedTo = clampedFrom + ADMIN_COMMENTS_PAGE_SIZE - 1;
    let retryQuery = supabase
      .from("project_comments")
      .select(
        "id, project_id, rating_id, author_name, comment, status, created_at, projects(title, slug), project_ratings(rating)"
      )
      .order("created_at", { ascending: false })
      .order("id", { ascending: false })
      .range(clampedFrom, clampedTo);

    if (statusFilter !== "all") {
      retryQuery = retryQuery.eq("status", statusFilter);
    }
    if (projectFilter !== "all") {
      retryQuery = retryQuery.eq("project_id", projectFilter);
    }

    const { data: clampedRows, error: clampedErr } = await retryQuery;
    if (clampedErr) {
      throw new Error(`Failed to load comments: ${clampedErr.message}`);
    }
    finalRows = clampedRows;
  }

  const mapped: AdminCommentItem[] = (
    (finalRows as unknown as JoinedCommentRow[]) ?? []
  ).map((row) => ({
    id: row.id,
    project_id: row.project_id,
    project_title: row.projects?.title ?? "—",
    project_slug: row.projects?.slug ?? "",
    rating_id: row.rating_id,
    rating: row.project_ratings?.rating ?? null,
    author_name: row.author_name,
    comment: row.comment,
    status: row.status,
    created_at: row.created_at,
  }));

  return {
    comments: mapped,
    totalCount,
    page: finalPage,
    totalPages,
    projects: (projects as Array<{ id: string; title: string }>) ?? [],
  };
}
