import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth";
import { getAdminComments } from "@/lib/queries/admin-comments";
import { getAdminT } from "@/lib/i18n/admin-server";
import { CommentModerator } from "@/components/admin/comment-moderator";
import type { ModerationStatus } from "@/types/database";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getAdminT();
  return { title: t.comments.pageTitle };
}

export default async function AdminCommentsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; project?: string; page?: string }>;
}) {
  const [, params, { t }] = await Promise.all([
    requireAdmin(),
    searchParams,
    getAdminT(),
  ]);

  const statusFilter: "all" | ModerationStatus =
    params.status === "pending" ||
    params.status === "approved" ||
    params.status === "hidden"
      ? params.status
      : "all";

  const projectFilter = params.project?.trim() || "all";
  const pageNum = Number(params.page ?? "1");

  const { comments, totalCount, page, totalPages, projects } =
    await getAdminComments({
      status: statusFilter,
      projectId: projectFilter,
      page: Number.isFinite(pageNum) && pageNum >= 1 ? pageNum : 1,
    });

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-graphite sm:text-2xl">
          {t.comments.heading(totalCount)}
        </h2>
        <p className="mt-1 text-sm text-ink-muted">{t.comments.subtitle}</p>
      </div>
      <CommentModerator
        comments={comments}
        projects={projects}
        statusFilter={statusFilter}
        projectFilter={projectFilter}
        page={page}
        totalPages={totalPages}
      />
    </div>
  );
}
