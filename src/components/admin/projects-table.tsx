"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { ExternalLink, Eye, Pencil, Star, Trash2 } from "lucide-react";
import {
  deleteProjectAction,
  toggleProjectFeaturedAction,
  toggleProjectPublishAction,
} from "@/app/admin/projects/actions";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button, buttonClasses } from "@/components/ui/button";
import { formatBnNumber } from "@/lib/format";
import type { AdminProjectListItem } from "@/lib/queries/admin-projects";

export function ProjectsTable({
  projects,
}: {
  projects: AdminProjectListItem[];
}) {
  const [message, setMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleTogglePublish = (project: AdminProjectListItem) => {
    const next = project.status === "published" ? "draft" : "published";
    startTransition(async () => {
      const res = await toggleProjectPublishAction(project.id, next);
      setMessage(res.error ?? res.success ?? null);
    });
  };

  const handleToggleFeatured = (project: AdminProjectListItem) => {
    startTransition(async () => {
      const res = await toggleProjectFeaturedAction(
        project.id,
        !project.is_featured
      );
      setMessage(res.error ?? res.success ?? null);
    });
  };

  const handleDelete = (project: AdminProjectListItem) => {
    const confirmed = window.confirm(
      `আপনি কি নিশ্চিতভাবে "${project.title}" প্রজেক্টটি এবং এর অব্যবহৃত ছবিসমূহ মুছে ফেলতে চান?`
    );
    if (!confirmed) return;

    startTransition(async () => {
      const res = await deleteProjectAction(project.id);
      setMessage(res.error ?? res.success ?? null);
    });
  };

  if (projects.length === 0) {
    return (
      <Card className="border-dashed border-dust-grey bg-white p-12 text-center">
        <p className="text-base font-medium text-graphite">
          এখনো কোনো প্রজেক্ট তৈরি করা হয়নি
        </p>
        <div className="mt-4">
          <Link
            href="/admin/projects/new"
            className={buttonClasses({ variant: "primary", size: "md" })}
          >
            প্রথম প্রজেক্ট তৈরি করুন
          </Link>
        </div>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {message ? (
        <p className="rounded-[var(--radius-sm)] border border-dust-grey bg-surface-muted px-4 py-2.5 text-sm text-graphite">
          {message}
        </p>
      ) : null}

      <div className="grid grid-cols-1 gap-4">
        {projects.map((project) => {
          const thumb = project.cover_thumb_url || project.cover_image_url;
          const totalViews =
            (Number(project.initial_view_count) || 0) +
            (Number(project.actual_view_count) || 0);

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
                      {project.status === "published" ? "প্রকাশিত" : "খসড়া"}
                    </Badge>
                    {project.is_featured ? (
                      <Badge variant="warning">নির্বাচিত</Badge>
                    ) : null}
                  </div>

                  <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ink-muted">
                    <span>স্লাগ: {project.slug}</span>
                    {project.category_name ? (
                      <span>ক্যাটাগরি: {project.category_name}</span>
                    ) : null}
                    <span className="inline-flex items-center gap-1">
                      <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                      {formatBnNumber(totalViews)}
                    </span>
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={isPending}
                  onClick={() => handleTogglePublish(project)}
                >
                  {project.status === "published"
                    ? "অপ্রকাশিত করুন"
                    : "প্রকাশ করুন"}
                </Button>

                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  disabled={isPending}
                  onClick={() => handleToggleFeatured(project)}
                  aria-label="নির্বাচিত টগল করুন"
                >
                  <Star
                    className={
                      project.is_featured
                        ? "h-4 w-4 fill-yale-blue text-yale-blue"
                        : "h-4 w-4 text-ink-muted"
                    }
                    aria-hidden="true"
                  />
                </Button>

                <Link
                  href={`/admin/projects/${project.id}`}
                  className={buttonClasses({ variant: "outline", size: "sm" })}
                >
                  <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                  সম্পাদনা
                </Link>

                {project.status === "published" ? (
                  <Link
                    href={`/projects/${encodeURIComponent(project.slug)}`}
                    target="_blank"
                    className={buttonClasses({ variant: "ghost", size: "sm" })}
                    aria-label="পাবলিক পেজ দেখুন"
                  >
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                ) : null}

                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  disabled={isPending}
                  onClick={() => handleDelete(project)}
                  aria-label="প্রজেক্ট মুছুন"
                  className="text-danger hover:bg-danger/10 hover:text-danger"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                </Button>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
