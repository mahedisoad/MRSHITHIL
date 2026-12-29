"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { ExternalLink, Eye, Loader2, Pencil, Star, Trash2 } from "lucide-react";
import {
  deleteProjectAction,
  toggleProjectFeaturedAction,
  toggleProjectPublishAction,
} from "@/app/admin/projects/actions";
import { useAdminI18n } from "@/components/admin/admin-i18n-provider";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button, buttonClasses } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { formatBnNumber } from "@/lib/format";
import type { AdminProjectListItem } from "@/lib/queries/admin-projects";

export function ProjectsTable({
  projects,
}: {
  projects: AdminProjectListItem[];
}) {
  const { locale, t } = useAdminI18n();
  const router = useRouter();
  const toast = useToast();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleTogglePublish = (project: AdminProjectListItem) => {
    const next = project.status === "published" ? "draft" : "published";
    setBusyId(project.id);
    startTransition(async () => {
      const res = await toggleProjectPublishAction(project.id, next);
      setBusyId(null);
      if (res.error) toast.error(res.error);
      else if (res.success) {
        toast.success(res.success);
        router.refresh();
      }
    });
  };

  const handleToggleFeatured = (project: AdminProjectListItem) => {
    setBusyId(project.id);
    startTransition(async () => {
      const res = await toggleProjectFeaturedAction(
        project.id,
        !project.is_featured
      );
      setBusyId(null);
      if (res.error) toast.error(res.error);
      else if (res.success) {
        toast.success(res.success);
        router.refresh();
      }
    });
  };

  const handleDelete = (project: AdminProjectListItem) => {
    const confirmed = window.confirm(t.projects.confirmDelete(project.title));
    if (!confirmed) return;

    setBusyId(project.id);
    startTransition(async () => {
      const res = await deleteProjectAction(project.id);
      setBusyId(null);
      if (res.error) toast.error(res.error);
      else if (res.success) {
        toast.success(res.success);
        router.refresh();
      }
    });
  };

  if (projects.length === 0) {
    return (
      <Card className="border-dashed border-dust-grey bg-white p-12 text-center">
        <p className="text-base font-medium text-graphite">{t.projects.empty}</p>
        <div className="mt-4">
          <Link
            href="/admin/projects/new"
            className={buttonClasses({ variant: "primary", size: "md" })}
          >
            {t.projects.createFirst}
          </Link>
        </div>
      </Card>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4">
      {projects.map((project) => {
        const thumb = project.cover_thumb_url || project.cover_image_url;
        const totalViews =
          (Number(project.initial_view_count) || 0) +
          (Number(project.actual_view_count) || 0);
        const rowBusy = isPending && busyId === project.id;

        return (
          <Card
            key={project.id}
            className="flex flex-col gap-4 border-dust-grey bg-white p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5"
          >
            <div className="flex min-w-0 items-center gap-4">
              <div className="h-16 w-24 shrink-0 overflow-hidden rounded-[var(--radius-sm)] border border-dust-grey bg-surface-muted">
                {thumb ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={thumb}
                    alt={project.title}
                    className="h-full w-full object-cover"
                  />
                ) : null}
              </div>

              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    href={`/admin/projects/${project.id}`}
                    className="truncate text-base font-semibold text-graphite hover:text-yale-blue"
                  >
                    {project.title}
                  </Link>
                  <Badge
                    variant={
                      project.status === "published" ? "success" : "neutral"
                    }
                  >
                    {project.status === "published"
                      ? t.projects.statusPublished
                      : t.projects.statusDraft}
                  </Badge>
                  {project.is_featured ? (
                    <Badge variant="warning">{t.projects.featuredBadge}</Badge>
                  ) : null}
                </div>

                <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ink-muted">
                  <span>
                    {t.projects.slugMeta} {project.slug}
                  </span>
                  {project.category_name ? (
                    <span>
                      {t.projects.categoryMeta} {project.category_name}
                    </span>
                  ) : null}
                  <span className="inline-flex items-center gap-1">
                    <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                    {locale === "bn" ? formatBnNumber(totalViews) : totalViews}
                  </span>
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={rowBusy}
                onClick={() => handleTogglePublish(project)}
              >
                {rowBusy ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                ) : null}
                {project.status === "published"
                  ? t.projects.unpublishBtn
                  : t.projects.publishBtn}
              </Button>

              <Button
                type="button"
                variant={project.is_featured ? "secondary" : "outline"}
                size="sm"
                disabled={rowBusy}
                onClick={() => handleToggleFeatured(project)}
              >
                <Star
                  className={
                    project.is_featured
                      ? "h-3.5 w-3.5 fill-current"
                      : "h-3.5 w-3.5"
                  }
                  aria-hidden="true"
                />
                {project.is_featured
                  ? t.projects.featuredBtn
                  : t.projects.featureBtn}
              </Button>

              <Link
                href={`/admin/projects/${project.id}`}
                className={buttonClasses({ variant: "outline", size: "sm" })}
              >
                <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                {t.common.edit}
              </Link>

              {project.status === "published" ? (
                <Link
                  href={`/projects/${encodeURIComponent(project.slug)}`}
                  target="_blank"
                  className={buttonClasses({ variant: "ghost", size: "sm" })}
                  aria-label={t.projects.viewPublic}
                >
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              ) : null}

              <Button
                type="button"
                variant="ghost"
                size="sm"
                disabled={rowBusy}
                onClick={() => handleDelete(project)}
                aria-label={t.common.delete}
                className="text-danger hover:bg-danger/10 hover:text-danger"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              </Button>
            </div>
          </Card>
        );
      })}
    </div>
  );
}
