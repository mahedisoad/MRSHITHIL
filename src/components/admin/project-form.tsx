"use client";

import { useEffect, useState, useTransition } from "react";
import { Loader2, Plus, Save, Trash2 } from "lucide-react";
import {
  createProjectAction,
  updateProjectAction,
  type ProjectActionState,
} from "@/app/admin/projects/actions";
import { useAdminI18n } from "@/components/admin/admin-i18n-provider";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { toEnglishSlug } from "@/lib/utils/slug";
import type { ProjectCategoryRow, ProjectRow } from "@/types/database";

interface DetailEntry {
  key: string;
  value: string;
}

export function ProjectForm({
  categories,
  project,
  justCreated = false,
}: {
  categories: ProjectCategoryRow[];
  project?: ProjectRow;
  justCreated?: boolean;
}) {
  const { t } = useAdminI18n();
  const toast = useToast();

  const [isPending, startTransition] = useTransition();
  const [slug, setSlug] = useState(project?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(Boolean(project?.slug));
  const [statusVal, setStatusVal] = useState<"draft" | "published">(
    project?.status ?? "draft"
  );
  const [featuredVal, setFeaturedVal] = useState(project?.is_featured ?? false);
  const [details, setDetails] = useState<DetailEntry[]>(() => {
    const entries = Object.entries(project?.details ?? {}).map(([k, v]) => ({
      key: k,
      value: v,
    }));
    return entries.length > 0 ? entries : [{ key: "", value: "" }];
  });

  useEffect(() => {
    if (justCreated) {
      toast.success(t.projects.messages.justCreated);
    }
  }, [justCreated, toast, t.projects.messages.justCreated]);

  const serializedDetails = JSON.stringify(
    Object.fromEntries(
      details
        .map((d) => [d.key.trim(), d.value.trim()] as const)
        .filter(([k, v]) => k && v)
    )
  );

  // Use onSubmit + useTransition instead of useActionState so React 19 does NOT
  // reset uncontrolled inputs when createProjectAction / updateProjectAction
  // returns a validation or duplicate-slug error.
  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);

    startTransition(async () => {
      const res: ProjectActionState = project
        ? await updateProjectAction(project.id, {}, formData)
        : await createProjectAction({}, formData);

      if (res?.error) {
        toast.error(res.error);
      } else if (res?.success) {
        toast.success(res.success);
      }
    });
  };

  return (
    <Card className="border-dust-grey bg-white p-6 sm:p-8">
      <form onSubmit={handleSubmit} className="space-y-6">
        <input type="hidden" name="details_json" value={serializedDetails} />

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label
              htmlFor="proj-title"
              className="mb-1.5 block text-sm font-medium text-graphite"
            >
              {t.projects.form.titleLabel}
            </label>
            <Input
              id="proj-title"
              name="title"
              required
              disabled={isPending}
              defaultValue={project?.title ?? ""}
              placeholder={t.projects.form.titlePlaceholder}
              onChange={(e) => {
                if (!project && !slugTouched) {
                  setSlug(toEnglishSlug(e.target.value));
                }
              }}
            />
          </div>

          <div>
            <label
              htmlFor="proj-slug"
              className="mb-1.5 block text-sm font-medium text-graphite"
            >
              {t.projects.form.slugLabel}
            </label>
            <Input
              id="proj-slug"
              name="slug"
              required
              disabled={isPending}
              value={slug}
              onChange={(e) => {
                setSlugTouched(true);
                setSlug(toEnglishSlug(e.target.value));
              }}
              placeholder={t.projects.form.slugPlaceholder}
            />
            <p className="mt-1 text-xs text-ink-muted">
              {t.projects.form.slugHelp(slug)}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
          <div>
            <label
              htmlFor="proj-category"
              className="mb-1.5 block text-sm font-medium text-graphite"
            >
              {t.projects.form.categoryLabel}
            </label>
            <select
              id="proj-category"
              name="category_id"
              disabled={isPending}
              defaultValue={project?.category_id ?? ""}
              className="min-h-11 w-full rounded-[var(--radius-sm)] border border-border-strong bg-surface px-3.5 py-2.5 text-sm text-ink focus:border-accent focus:outline-none"
            >
              <option value="">{t.projects.form.categoryEmpty}</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="proj-status"
              className="mb-1.5 block text-sm font-medium text-graphite"
            >
              {t.projects.form.statusLabel}
            </label>
            <select
              id="proj-status"
              name="status"
              disabled={isPending}
              value={statusVal}
              onChange={(e) =>
                setStatusVal(
                  e.target.value === "published" ? "published" : "draft"
                )
              }
              className="min-h-11 w-full rounded-[var(--radius-sm)] border border-border-strong bg-surface px-3.5 py-2.5 text-sm text-ink focus:border-accent focus:outline-none"
            >
              <option value="draft">{t.projects.form.statusDraftOpt}</option>
              <option value="published">
                {t.projects.form.statusPublishedOpt}
              </option>
            </select>
          </div>

          <div>
            <label
              htmlFor="proj-order"
              className="mb-1.5 block text-sm font-medium text-graphite"
            >
              {t.projects.form.orderLabel}
            </label>
            <Input
              id="proj-order"
              name="sort_order"
              type="number"
              min={0}
              disabled={isPending}
              defaultValue={project?.sort_order ?? 0}
            />
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center gap-2.5">
            <input
              id="proj-featured"
              name="is_featured"
              type="checkbox"
              disabled={isPending}
              checked={featuredVal}
              onChange={(e) => setFeaturedVal(e.target.checked)}
              className="h-4 w-4 rounded border-border-strong text-yale-blue"
            />
            <label
              htmlFor="proj-featured"
              className="text-sm font-medium text-graphite"
            >
              {t.projects.form.featuredLabel}
            </label>
          </div>
          {featuredVal && statusVal === "draft" ? (
            <p className="rounded-[var(--radius-sm)] border border-yale-blue/25 bg-yale-blue/10 px-3 py-2 text-xs text-yale-blue">
              {t.projects.form.featuredDraftWarning}
            </p>
          ) : null}
        </div>

        <div>
          <label
            htmlFor="proj-short"
            className="mb-1.5 block text-sm font-medium text-graphite"
          >
            {t.projects.form.shortDescLabel}
          </label>
          <Textarea
            id="proj-short"
            name="short_description"
            disabled={isPending}
            className="min-h-20"
            defaultValue={project?.short_description ?? ""}
            placeholder={t.projects.form.shortDescPlaceholder}
          />
        </div>

        <div>
          <label
            htmlFor="proj-desc"
            className="mb-1.5 block text-sm font-medium text-graphite"
          >
            {t.projects.form.descLabel}
          </label>
          <Textarea
            id="proj-desc"
            name="description"
            disabled={isPending}
            className="min-h-36"
            defaultValue={project?.description ?? ""}
            placeholder={t.projects.form.descPlaceholder}
          />
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
          <div>
            <label
              htmlFor="proj-location"
              className="mb-1.5 block text-sm font-medium text-graphite"
            >
              {t.projects.form.locationLabel}
            </label>
            <Input
              id="proj-location"
              name="location"
              disabled={isPending}
              defaultValue={project?.location ?? ""}
              placeholder={t.projects.form.locationPlaceholder}
            />
          </div>

          <div>
            <label
              htmlFor="proj-design-type"
              className="mb-1.5 block text-sm font-medium text-graphite"
            >
              {t.projects.form.designTypeLabel}
            </label>
            <Input
              id="proj-design-type"
              name="design_type"
              disabled={isPending}
              defaultValue={project?.design_type ?? ""}
              placeholder={t.projects.form.designTypePlaceholder}
            />
          </div>

          <div>
            <label
              htmlFor="proj-date"
              className="mb-1.5 block text-sm font-medium text-graphite"
            >
              {t.projects.form.dateLabel}
            </label>
            <Input
              id="proj-date"
              name="completion_date"
              type="date"
              disabled={isPending}
              defaultValue={project?.completion_date ?? ""}
            />
          </div>
        </div>

        <div className="space-y-3 border-t border-dust-grey pt-5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-sm font-semibold text-graphite">
              {t.projects.form.detailsHeading}
            </p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={isPending}
              onClick={() =>
                setDetails((prev) => [...prev, { key: "", value: "" }])
              }
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              {t.projects.form.addDetailRow}
            </Button>
          </div>
          {details.map((item, idx) => (
            <div key={idx} className="grid grid-cols-1 gap-2 sm:grid-cols-12">
              <div className="sm:col-span-5">
                <Input
                  disabled={isPending}
                  placeholder={t.projects.form.detailKeyPlaceholder}
                  value={item.key}
                  onChange={(e) =>
                    setDetails((prev) =>
                      prev.map((row, i) =>
                        i === idx ? { ...row, key: e.target.value } : row
                      )
                    )
                  }
                />
              </div>
              <div className="sm:col-span-6">
                <Input
                  disabled={isPending}
                  placeholder={t.projects.form.detailValPlaceholder}
                  value={item.value}
                  onChange={(e) =>
                    setDetails((prev) =>
                      prev.map((row, i) =>
                        i === idx ? { ...row, value: e.target.value } : row
                      )
                    )
                  }
                />
              </div>
              <div className="flex items-center sm:col-span-1">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  disabled={isPending}
                  aria-label={t.projects.form.removeDetailRow}
                  onClick={() =>
                    setDetails((prev) =>
                      prev.length === 1
                        ? [{ key: "", value: "" }]
                        : prev.filter((_, i) => i !== idx)
                    )
                  }
                >
                  <Trash2 className="h-4 w-4 text-danger" aria-hidden="true" />
                </Button>
              </div>
            </div>
          ))}
        </div>

        <div className="space-y-4 border-t border-dust-grey pt-5">
          <p className="text-sm font-semibold text-graphite">
            {t.projects.form.seoHeading}
          </p>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="proj-seo-title"
                className="mb-1.5 block text-sm font-medium text-graphite"
              >
                {t.projects.form.seoTitleLabel}
              </label>
              <Input
                id="proj-seo-title"
                name="seo_title"
                disabled={isPending}
                defaultValue={project?.seo_title ?? ""}
                placeholder={t.projects.form.seoTitlePlaceholder}
              />
            </div>
            <div>
              <label
                htmlFor="proj-seo-desc"
                className="mb-1.5 block text-sm font-medium text-graphite"
              >
                {t.projects.form.seoDescLabel}
              </label>
              <Input
                id="proj-seo-desc"
                name="seo_description"
                disabled={isPending}
                defaultValue={project?.seo_description ?? ""}
                placeholder={t.projects.form.seoDescPlaceholder}
              />
            </div>
          </div>
        </div>

        <Button type="submit" variant="primary" size="lg" disabled={isPending}>
          {isPending ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              {t.common.saving}
            </>
          ) : (
            <>
              <Save className="h-4 w-4" aria-hidden="true" />
              {project
                ? t.projects.form.submitUpdate
                : t.projects.form.submitCreate}
            </>
          )}
        </Button>
      </form>
    </Card>
  );
}
