import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth";
import { getAdminComments } from "@/lib/queries/admin-comments";
import { getAdminT } from "@/lib/i18n/admin-server";
import { CommentModerator } from "@/components/admin/comment-moderator";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getAdminT();
  return { title: t.comments.pageTitle };
}

export default async function AdminCommentsPage() {
  const [, { comments, projects }, { t }] = await Promise.all([
    requireAdmin(),
    getAdminComments(),
    getAdminT(),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-graphite sm:text-2xl">
          {t.comments.heading(comments.length)}
        </h2>
        <p className="mt-1 text-sm text-ink-muted">{t.comments.subtitle}</p>
      </div>
      <CommentModerator comments={comments} projects={projects} />
    </div>
  );
}
