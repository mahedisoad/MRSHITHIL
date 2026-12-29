"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Check, EyeOff, Loader2, Star, Trash2 } from "lucide-react";
import {
  approveCommentAction,
  deleteCommentAction,
  hideCommentAction,
} from "@/app/admin/comments/actions";
import { useAdminI18n } from "@/components/admin/admin-i18n-provider";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";
import type { AdminCommentItem } from "@/lib/queries/admin-comments";
import type { ModerationStatus } from "@/types/database";

type StatusFilter = "all" | ModerationStatus;

export function CommentModerator({
  comments,
  projects,
  statusFilter,
  projectFilter,
  page,
  totalPages,
}: {
  comments: AdminCommentItem[];
  projects: Array<{ id: string; title: string }>;
  statusFilter: StatusFilter;
  projectFilter: string;
  page: number;
  totalPages: number;
}) {
  const { locale, t } = useAdminI18n();
  const router = useRouter();
  const toast = useToast();

  // Track pending IDs independently so concurrent actions cannot overwrite each other.
  const [busyIds, setBusyIds] = useState<string[]>([]);

  const navigateFilters = (
    nextStatus: StatusFilter,
    nextProject: string,
    nextPage: number
  ) => {
    const params = new URLSearchParams();
    if (nextStatus !== "all") params.set("status", nextStatus);
    if (nextProject !== "all") params.set("project", nextProject);
    if (nextPage > 1) params.set("page", String(nextPage));
    const qs = params.toString();
    router.push(qs ? `/admin/comments?${qs}` : "/admin/comments");
  };

  const handleAction = async (
    id: string,
    fn: (commentId: string) => Promise<{ error?: string; success?: string }>
  ) => {
    setBusyIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
    try {
      const res = await fn(id);
      if (res.error) toast.error(res.error);
      else if (res.success) toast.success(res.success);
    } finally {
      setBusyIds((prev) => prev.filter((item) => item !== id));
    }
  };

  const handleDelete = (id: string) => {
    if (!window.confirm(t.comments.confirmDelete)) return;
    void handleAction(id, deleteCommentAction);
  };

  const statusTabs: Array<{ key: StatusFilter; label: string }> = [
    { key: "all", label: t.comments.statusAll },
    { key: "pending", label: t.comments.statusPending },
    { key: "approved", label: t.comments.statusApproved },
    { key: "hidden", label: t.comments.statusHidden },
  ];

  const statusBadge = (status: ModerationStatus) => {
    if (status === "approved") {
      return <Badge variant="success">{t.comments.statusApproved}</Badge>;
    }
    if (status === "hidden") {
      return <Badge variant="neutral">{t.comments.statusHidden}</Badge>;
    }
    return <Badge variant="warning">{t.comments.statusPending}</Badge>;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {statusTabs.map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => navigateFilters(tab.key, projectFilter, 1)}
              className={cn(
                "min-h-9 cursor-pointer rounded-full border px-4 py-1.5 text-xs font-medium transition-colors sm:text-sm",
                statusFilter === tab.key
                  ? "border-yale-blue bg-yale-blue text-white"
                  : "border-dust-grey bg-white text-graphite hover:border-stormy-teal"
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <select
          value={projectFilter}
          onChange={(e) => navigateFilters(statusFilter, e.target.value, 1)}
          aria-label={t.comments.filterAllProjects}
          className="min-h-10 rounded-[var(--radius-sm)] border border-border-strong bg-surface px-3.5 py-2 text-sm text-ink focus:border-accent focus:outline-none sm:w-64"
        >
          <option value="all">{t.comments.filterAllProjects}</option>
          {projects.map((p) => (
            <option key={p.id} value={p.id}>
              {p.title}
            </option>
          ))}
        </select>
      </div>

      {comments.length === 0 ? (
        <Card className="border-dashed border-dust-grey bg-white p-10 text-center text-sm text-ink-muted">
          {t.comments.empty}
        </Card>
      ) : (
        <div className="space-y-4">
          {comments.map((item) => {
            const rowBusy = busyIds.includes(item.id);
            return (
              <Card
                key={item.id}
                className="flex flex-col gap-4 border-dust-grey bg-white p-5"
              >
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="text-sm font-semibold text-graphite">
                      {item.author_name}
                    </span>
                    {statusBadge(item.status)}
                    {item.rating !== null ? (
                      <span className="inline-flex items-center gap-0.5 text-yale-blue">
                        <span className="sr-only">
                          {t.comments.ratingSr(item.rating)}
                        </span>
                        {Array.from({ length: item.rating }).map((_, idx) => (
                          <Star
                            key={idx}
                            className="h-3.5 w-3.5 fill-current"
                            aria-hidden="true"
                          />
                        ))}
                      </span>
                    ) : null}
                  </div>

                  <div className="flex flex-wrap items-center gap-3 text-xs text-ink-muted">
                    {item.project_slug ? (
                      <Link
                        href={`/projects/${encodeURIComponent(item.project_slug)}`}
                        target="_blank"
                        className="font-medium text-yale-blue hover:underline"
                      >
                        {item.project_title}
                      </Link>
                    ) : (
                      <span>{item.project_title}</span>
                    )}
                    <time dateTime={item.created_at}>
                      {new Date(item.created_at).toLocaleDateString(
                        locale === "bn" ? "bn-BD" : "en-US",
                        { year: "numeric", month: "short", day: "numeric" }
                      )}
                    </time>
                  </div>
                </div>

                <p className="whitespace-pre-line text-sm text-ink-muted">
                  {item.comment}
                </p>

                <div className="flex flex-wrap items-center gap-2 border-t border-dust-grey/70 pt-3">
                  {item.status !== "approved" ? (
                    <Button
                      type="button"
                      variant="primary"
                      size="sm"
                      disabled={rowBusy}
                      onClick={() =>
                        void handleAction(item.id, approveCommentAction)
                      }
                    >
                      {rowBusy ? (
                        <Loader2
                          className="h-3.5 w-3.5 animate-spin"
                          aria-hidden="true"
                        />
                      ) : (
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                      {t.comments.approveBtn}
                    </Button>
                  ) : null}

                  {item.status !== "hidden" ? (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={rowBusy}
                      onClick={() =>
                        void handleAction(item.id, hideCommentAction)
                      }
                    >
                      <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                      {t.comments.hideBtn}
                    </Button>
                  ) : null}

                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    disabled={rowBusy}
                    onClick={() => handleDelete(item.id)}
                    className="text-danger hover:bg-danger/10 hover:text-danger"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    {t.common.delete}
                  </Button>
                </div>
              </Card>
            );
          })}

          {totalPages > 1 ? (
            <div className="flex items-center justify-between gap-4 pt-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={page <= 1}
                onClick={() =>
                  navigateFilters(statusFilter, projectFilter, page - 1)
                }
              >
                {t.comments.prevPage}
              </Button>
              <span className="text-xs text-ink-muted">
                {t.comments.pageOf(page, totalPages)}
              </span>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={page >= totalPages}
                onClick={() =>
                  navigateFilters(statusFilter, projectFilter, page + 1)
                }
              >
                {t.comments.nextPage}
              </Button>
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}
