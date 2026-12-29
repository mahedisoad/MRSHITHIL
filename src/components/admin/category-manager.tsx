"use client";

import { useActionState, useEffect, useRef, useState, useTransition } from "react";
import { Check, Loader2, Pencil, Plus, Trash2, X } from "lucide-react";
import {
  createCategoryAction,
  deleteCategoryAction,
  updateCategoryAction,
  type ActionResult,
} from "@/app/admin/categories/actions";
import { useAdminI18n } from "@/components/admin/admin-i18n-provider";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { toEnglishSlug } from "@/lib/utils/slug";
import type { ProjectCategoryRow } from "@/types/database";

const initialResult: ActionResult = {};

export function CategoryManager({
  categories,
}: {
  categories: ProjectCategoryRow[];
}) {
  const { t } = useAdminI18n();
  const toast = useToast();
  const formRef = useRef<HTMLFormElement>(null);
  const [createState, createFormAction, isCreating] = useActionState(
    createCategoryAction,
    initialResult
  );
  const [slugDraft, setSlugDraft] = useState("");
  const [slugTouched, setSlugTouched] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    if (createState.error) {
      toast.error(createState.error);
    } else if (createState.success) {
      toast.success(createState.success);
      formRef.current?.reset();
      setSlugDraft("");
      setSlugTouched(false);
    }
  }, [createState, toast]);

  const handleDelete = (cat: ProjectCategoryRow) => {
    const confirmed = window.confirm(t.categories.confirmDelete(cat.name));
    if (!confirmed) return;

    setPendingDeleteId(cat.id);
    startTransition(async () => {
      const res = await deleteCategoryAction(cat.id);
      setPendingDeleteId(null);
      if (res.error) toast.error(res.error);
      else if (res.success) toast.success(res.success);
    });
  };

  return (
    <div className="space-y-6">
      <Card className="border-dust-grey bg-white p-6">
        <h2 className="text-lg font-semibold text-graphite">
          {t.categories.addTitle}
        </h2>
        <form ref={formRef} action={createFormAction} className="mt-4 space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label
                htmlFor="cat-name"
                className="mb-1.5 block text-sm font-medium text-graphite"
              >
                {t.categories.nameLabel}
              </label>
              <Input
                id="cat-name"
                name="name"
                required
                disabled={isCreating}
                placeholder={t.categories.namePlaceholder}
                onChange={(e) => {
                  if (!slugTouched) {
                    setSlugDraft(toEnglishSlug(e.target.value));
                  }
                }}
              />
            </div>

            <div>
              <label
                htmlFor="cat-slug"
                className="mb-1.5 block text-sm font-medium text-graphite"
              >
                {t.categories.slugLabel}
              </label>
              <Input
                id="cat-slug"
                name="slug"
                required
                disabled={isCreating}
                value={slugDraft}
                onChange={(e) => {
                  setSlugTouched(true);
                  setSlugDraft(toEnglishSlug(e.target.value));
                }}
                placeholder={t.categories.slugPlaceholder}
              />
              <p className="mt-1 text-xs text-ink-muted">
                {t.categories.slugHelp}
              </p>
            </div>

            <div>
              <label
                htmlFor="cat-order"
                className="mb-1.5 block text-sm font-medium text-graphite"
              >
                {t.categories.orderLabel}
              </label>
              <Input
                id="cat-order"
                name="sort_order"
                type="number"
                min={0}
                disabled={isCreating}
                defaultValue={categories.length}
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="cat-desc"
              className="mb-1.5 block text-sm font-medium text-graphite"
            >
              {t.categories.descLabel}
            </label>
            <Textarea
              id="cat-desc"
              name="description"
              disabled={isCreating}
              className="min-h-20"
              placeholder={t.categories.descPlaceholder}
            />
          </div>

          <Button type="submit" variant="primary" size="md" disabled={isCreating}>
            {isCreating ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                {t.common.saving}
              </>
            ) : (
              <>
                <Plus className="h-4 w-4" aria-hidden="true" />
                {t.categories.addButton}
              </>
            )}
          </Button>
        </form>
      </Card>

      <Card className="border-dust-grey bg-white p-6">
        <h2 className="text-lg font-semibold text-graphite">
          {t.categories.listTitle(categories.length)}
        </h2>

        {categories.length === 0 ? (
          <p className="mt-4 text-sm text-ink-muted">{t.categories.empty}</p>
        ) : (
          <div className="mt-4 divide-y divide-dust-grey">
            {categories.map((cat) =>
              editingId === cat.id ? (
                <CategoryEditRow
                  key={cat.id}
                  category={cat}
                  onCancel={() => setEditingId(null)}
                  onSaved={(res) => {
                    setEditingId(null);
                    if (res.success) toast.success(res.success);
                  }}
                />
              ) : (
                <div
                  key={cat.id}
                  className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <p className="font-semibold text-graphite">{cat.name}</p>
                    <p className="text-xs text-ink-muted">
                      {t.categories.slugMeta} <code>{cat.slug}</code> •{" "}
                      {t.categories.orderMeta} {cat.sort_order}
                    </p>
                    {cat.description ? (
                      <p className="mt-1 text-sm text-ink-muted">
                        {cat.description}
                      </p>
                    ) : null}
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={isPending}
                      onClick={() => setEditingId(cat.id)}
                    >
                      <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                      {t.common.edit}
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      disabled={isPending && pendingDeleteId === cat.id}
                      onClick={() => handleDelete(cat)}
                      className="text-danger hover:bg-danger/10 hover:text-danger"
                    >
                      {isPending && pendingDeleteId === cat.id ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                      ) : (
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                      {t.common.delete}
                    </Button>
                  </div>
                </div>
              )
            )}
          </div>
        )}
      </Card>
    </div>
  );
}

function CategoryEditRow({
  category,
  onCancel,
  onSaved,
}: {
  category: ProjectCategoryRow;
  onCancel: () => void;
  onSaved: (res: ActionResult) => void;
}) {
  const { t } = useAdminI18n();
  const toast = useToast();
  const [slug, setSlug] = useState(category.slug);
  const [isPending, startTransition] = useTransition();

  const handleSubmit = (formData: FormData) => {
    startTransition(async () => {
      const res = await updateCategoryAction(category.id, {}, formData);
      if (res.error) {
        toast.error(res.error);
        return;
      }
      onSaved(res);
    });
  };

  return (
    <form action={handleSubmit} className="space-y-3 py-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <Input name="name" defaultValue={category.name} required disabled={isPending} />
        <Input
          name="slug"
          value={slug}
          onChange={(e) => setSlug(toEnglishSlug(e.target.value))}
          required
          disabled={isPending}
        />
        <Input
          name="sort_order"
          type="number"
          min={0}
          defaultValue={category.sort_order}
          disabled={isPending}
        />
      </div>
      <Textarea
        name="description"
        defaultValue={category.description}
        className="min-h-16"
        disabled={isPending}
      />
      <div className="flex items-center gap-2">
        <Button type="submit" variant="primary" size="sm" disabled={isPending}>
          {isPending ? (
            <>
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              {t.common.saving}
            </>
          ) : (
            <>
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
              {t.common.save}
            </>
          )}
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={onCancel}
          disabled={isPending}
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
          {t.common.cancel}
        </Button>
      </div>
    </form>
  );
}
