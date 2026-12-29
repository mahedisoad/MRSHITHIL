"use client";

import { useActionState, useState, useTransition } from "react";
import { Pencil, Plus, Trash2, Check, X } from "lucide-react";
import {
  createCategoryAction,
  deleteCategoryAction,
  updateCategoryAction,
  type ActionResult,
} from "@/app/admin/categories/actions";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { toEnglishSlug } from "@/lib/utils/slug";
import type { ProjectCategoryRow } from "@/types/database";

const initialResult: ActionResult = {};

export function CategoryManager({
  categories,
}: {
  categories: ProjectCategoryRow[];
}) {
  const [createState, createFormAction, isCreating] = useActionState(
    createCategoryAction,
    initialResult
  );
  const [slugDraft, setSlugDraft] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [actionMessage, setActionMessage] = useState<ActionResult | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleDelete = (cat: ProjectCategoryRow) => {
    const confirmed = window.confirm(
      `আপনি কি নিশ্চিতভাবে "${cat.name}" ক্যাটাগরিটি মুছে ফেলতে চান? এই ক্যাটাগরির প্রজেক্টগুলো থেকে যাবে, শুধু ক্যাটাগরি সংযোগ বিচ্ছিন্ন হবে।`
    );
    if (!confirmed) return;

    startTransition(async () => {
      const res = await deleteCategoryAction(cat.id);
      setActionMessage(res);
    });
  };

  return (
    <div className="space-y-6">
      <Card className="border-dust-grey bg-white p-6">
        <h2 className="text-lg font-semibold text-graphite">
          নতুন ক্যাটাগরি যোগ করুন
        </h2>
        <form action={createFormAction} className="mt-4 space-y-4">
          {createState.error ? (
            <p className="rounded-[var(--radius-sm)] border border-danger/30 bg-danger/10 px-3 py-2 text-sm text-danger">
              {createState.error}
            </p>
          ) : null}
          {createState.success ? (
            <p className="rounded-[var(--radius-sm)] border border-stormy-teal/30 bg-accent-soft px-3 py-2 text-sm text-yale-blue">
              {createState.success}
            </p>
          ) : null}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label
                htmlFor="cat-name"
                className="mb-1.5 block text-sm font-medium text-graphite"
              >
                ক্যাটাগরির নাম
              </label>
              <Input
                id="cat-name"
                name="name"
                required
                placeholder="যেমন: ৩ডি এক্সটেরিয়র ডিজাইন"
                onChange={(e) => {
                  const candidate = toEnglishSlug(e.target.value);
                  if (candidate && !slugDraft) {
                    setSlugDraft(candidate);
                  }
                }}
              />
            </div>

            <div>
              <label
                htmlFor="cat-slug"
                className="mb-1.5 block text-sm font-medium text-graphite"
              >
                ইংরেজি স্লাগ (URL)
              </label>
              <Input
                id="cat-slug"
                name="slug"
                required
                value={slugDraft}
                onChange={(e) => setSlugDraft(toEnglishSlug(e.target.value))}
                placeholder="3d-exterior-design"
              />
            </div>

            <div>
              <label
                htmlFor="cat-order"
                className="mb-1.5 block text-sm font-medium text-graphite"
              >
                প্রদর্শনের ক্রম
              </label>
              <Input
                id="cat-order"
                name="sort_order"
                type="number"
                min={0}
                defaultValue={categories.length}
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="cat-desc"
              className="mb-1.5 block text-sm font-medium text-graphite"
            >
              সংক্ষিপ্ত বিবরণ (ঐচ্ছিক)
            </label>
            <Textarea
              id="cat-desc"
              name="description"
              className="min-h-20"
              placeholder="ক্যাটাগরি সম্পর্কে সংক্ষিপ্ত বিবরণ..."
            />
          </div>

          <Button type="submit" variant="primary" size="md" disabled={isCreating}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            {isCreating ? "সংরক্ষণ হচ্ছে..." : "ক্যাটাগরি যোগ করুন"}
          </Button>
        </form>
      </Card>

      <Card className="border-dust-grey bg-white p-6">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-lg font-semibold text-graphite">
            বিদ্যমান ক্যাটাগরি ({categories.length})
          </h2>
          {actionMessage?.error ? (
            <span className="text-xs text-danger">{actionMessage.error}</span>
          ) : actionMessage?.success ? (
            <span className="text-xs text-yale-blue">{actionMessage.success}</span>
          ) : null}
        </div>

        {categories.length === 0 ? (
          <p className="mt-4 text-sm text-ink-muted">
            এখনো কোনো ক্যাটাগরি তৈরি করা হয়নি।
          </p>
        ) : (
          <div className="mt-4 divide-y divide-dust-grey">
            {categories.map((cat) =>
              editingId === cat.id ? (
                <CategoryEditRow
                  key={cat.id}
                  category={cat}
                  onCancel={() => setEditingId(null)}
                  onSaved={(msg) => {
                    setEditingId(null);
                    setActionMessage(msg);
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
                      স্লাগ: <code>{cat.slug}</code> • ক্রম: {cat.sort_order}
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
                      onClick={() => setEditingId(cat.id)}
                    >
                      <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                      সম্পাদনা
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      disabled={isPending}
                      onClick={() => handleDelete(cat)}
                      className="text-danger hover:bg-danger/10 hover:text-danger"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      মুছুন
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
  const [slug, setSlug] = useState(category.slug);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleSubmit = (formData: FormData) => {
    startTransition(async () => {
      const res = await updateCategoryAction(category.id, {}, formData);
      if (res.error) {
        setError(res.error);
        return;
      }
      onSaved(res);
    });
  };

  return (
    <form action={handleSubmit} className="space-y-3 py-4">
      {error ? <p className="text-xs text-danger">{error}</p> : null}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <Input name="name" defaultValue={category.name} required />
        <Input
          name="slug"
          value={slug}
          onChange={(e) => setSlug(toEnglishSlug(e.target.value))}
          required
        />
        <Input
          name="sort_order"
          type="number"
          min={0}
          defaultValue={category.sort_order}
        />
      </div>
      <Textarea
        name="description"
        defaultValue={category.description}
        className="min-h-16"
      />
      <div className="flex items-center gap-2">
        <Button type="submit" variant="primary" size="sm" disabled={isPending}>
          <Check className="h-3.5 w-3.5" aria-hidden="true" />
          সংরক্ষণ করুন
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={onCancel}
          disabled={isPending}
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
          বাতিল
        </Button>
      </div>
    </form>
  );
}
