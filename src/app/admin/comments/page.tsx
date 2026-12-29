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

function firstParam(value: string | string[] | undefined): string | undefined {
  if (typeof value === "string") return value;
  if (Array.isArray(value)) return value[0];
  return undefined;
}

export default async function AdminCommentsPage({
  searchParams,
}: {
  searchParams: Promise<{
    status?: string | string[];
    project?: string | string[];
    page?: string | string[];
  }>;
}) {
  const [, params, { t }] = await Promise.all([
    requireAdmin(),
    searchParams,
    getAdminT(),
  ]);

  const rawStatus = firstParam(params.status);
  const rawProject = firstParam(params.project);
  const rawPage = firstParam(params.page);

  const statusFilter: "all" | ModerationStatus =
    rawStatus === "pending" ||
    rawStatus === "approved" ||
    rawStatus === "hidden"
      ? rawStatus
      : "all";

  const projectFilter = rawProject?.trim() || "all";
  const pageNum = Number(rawPage ?? "1");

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
