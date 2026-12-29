import "server-only";
import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import type { ModerationStatus } from "@/types/database";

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

export async function getAdminComments(): Promise<{
  comments: AdminCommentItem[];
  projects: Array<{ id: string; title: string }>;
}> {
  await requireAdmin();
  const supabase = await createClient();

  const [{ data: rows, error }, { data: projects }] = await Promise.all([
    supabase
      .from("project_comments")
      .select(
        "id, project_id, rating_id, author_name, comment, status, created_at, projects(title, slug), project_ratings(rating)"
      )
      .order("created_at", { ascending: false }),
    supabase
      .from("projects")
      .select("id, title")
      .order("title", { ascending: true }),
  ]);

  if (error) {
    throw new Error(`Failed to load comments: ${error.message}`);
  }

  const mapped: AdminCommentItem[] = ((rows as unknown as JoinedCommentRow[]) ?? []).map(
    (row) => ({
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
    })
  );

  return {
    comments: mapped,
    projects: (projects as Array<{ id: string; title: string }>) ?? [],
  };
}
