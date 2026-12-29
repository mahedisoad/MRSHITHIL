"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import {
  ArrowDown,
  ArrowUp,
  Loader2,
  Pencil,
  Plus,
  Quote,
  Save,
  Star,
  Trash2,
  X,
} from "lucide-react";
import {
  createTestimonialAction,
  deleteTestimonialAction,
  reorderTestimonialsAction,
  toggleTestimonialPublishAction,
  updateTestimonialAction,
} from "@/app/admin/testimonials/actions";
import { useAdminI18n } from "@/components/admin/admin-i18n-provider";
import { SingleImagePicker } from "@/components/admin/single-image-picker";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import type { TestimonialRow } from "@/types/database";

export function TestimonialManager({
  initialTestimonials,
}: {
  initialTestimonials: TestimonialRow[];
}) {
  const { t } = useAdminI18n();
  const toast = useToast();

  const [testimonials, setTestimonials] =
    useState<TestimonialRow[]>(initialTestimonials);
  const [editing, setEditing] = useState<TestimonialRow | null>(null);
  const editSessionRef = useRef(0);
  const [editSession, setEditSession] = useState(0);
  const [formResetNonce, setFormResetNonce] = useState(0);
  const [busyIds, setBusyIds] = useState<string[]>([]);
  const [isReordering, setIsReordering] = useState(false);

  useEffect(() => {
    setTestimonials(initialTestimonials);
    setEditing((current) => {
      if (!current) return null;
      const updated = initialTestimonials.find((item) => item.id === current.id);
      if (!updated) return current;
      if (
        updated.is_published === current.is_published &&
        updated.sort_order === current.sort_order
      ) {
        return current;
      }
      return {
        ...current,
        is_published: updated.is_published,
        sort_order: updated.sort_order,
      };
    });
  }, [initialTestimonials]);

  const startEdit = (item: TestimonialRow) => {
    const nextSession = ++editSessionRef.current;
    setEditSession(nextSession);
    setEditing(item);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const cancelEdit = () => {
    const nextSession = ++editSessionRef.current;
    setEditSession(nextSession);
    setEditing(null);
    setFormResetNonce((n) => n + 1);
  };

  const handleSaved = (sessionToken: number) => {
    if (editSessionRef.current !== sessionToken) return;
    const nextSession = ++editSessionRef.current;
    setEditSession(nextSession);
    setEditing(null);
    setFormResetNonce((n) => n + 1);
  };

  const handleTogglePublish = async (item: TestimonialRow) => {
    setBusyIds((prev) => [...prev, item.id]);
    try {
      const res = await toggleTestimonialPublishAction(
        item.id,
        !item.is_published
      );
      if (res.error) toast.error(res.error);
      else if (res.success) {
        const nextPublished = !item.is_published;
        setEditing((current) =>
          current && current.id === item.id
            ? { ...current, is_published: nextPublished }
            : current
        );
        toast.success(res.success);
      }
    } finally {
      setBusyIds((prev) => prev.filter((id) => id !== item.id));
    }
  };

  const handleMove = async (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= testimonials.length || isReordering) return;

    const previous = testimonials;
    const next = [...testimonials];
    const [moved] = next.splice(index, 1);
    next.splice(target, 0, moved);
    setTestimonials(next);
    setIsReordering(true);

    try {
      const res = await reorderTestimonialsAction(next.map((item) => item.id));
      if (res.error) {
        setTestimonials(previous);
        toast.error(res.error);
      } else if (res.success) {
        setEditing((current) => {
          if (!current) return null;
          const nextIdx = next.findIndex((item) => item.id === current.id);
          if (nextIdx === -1 || nextIdx === current.sort_order) return current;
          return { ...current, sort_order: nextIdx };
        });
        toast.success(res.success);
      }
    } catch {
      setTestimonials(previous);
      toast.error(t.testimonials.messages.reorderError);
    } finally {
      setIsReordering(false);
    }
  };

  const handleDelete = async (item: TestimonialRow) => {
    if (!window.confirm(t.testimonials.confirmDelete(item.client_name))) {
      return;
    }
    const initiatedSession = editSessionRef.current;
    const wasEditingItem = editing?.id === item.id;
    setBusyIds((prev) => [...prev, item.id]);
    try {
      const res = await deleteTestimonialAction(item.id);
      if (res.error) toast.error(res.error);
      else if (res.success) {
        if (wasEditingItem && editSessionRef.current === initiatedSession) {
          cancelEdit();
        }
        toast.success(res.success);
      }
    } finally {
      setBusyIds((prev) => prev.filter((id) => id !== item.id));
    }
  };

  return (
    <div className="space-y-6">
      <TestimonialForm
        key={editing ? `edit-${editing.id}` : `new-${formResetNonce}`}
        editing={editing}
        sessionToken={editSession}
        defaultSortOrder={testimonials.length}
        onSaved={handleSaved}
        onCancel={cancelEdit}
      />

      {testimonials.length === 0 ? (
        <Card className="border-dashed border-dust-grey bg-white p-10 text-center text-sm text-ink-muted">
          {t.testimonials.empty}
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {testimonials.map((item, idx) => {
            const rowBusy = busyIds.includes(item.id);
            return (
              <Card
                key={item.id}
                className="flex flex-col gap-4 border-dust-grey bg-white p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5"
              >
                <div className="flex min-w-0 items-start gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full border border-dust-grey bg-surface-muted">
                    {item.client_image_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={item.client_image_url}
                        alt={item.client_name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <Quote
                        className="h-5 w-5 text-stormy-teal"
                        aria-hidden="true"
                      />
                    )}
                  </div>

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-base font-semibold text-graphite">
                        {item.client_name}
                      </p>
                      <Badge
                        variant={item.is_published ? "success" : "neutral"}
                      >
                        {item.is_published
                          ? t.testimonials.publishedBadge
                          : t.testimonials.draftBadge}
                      </Badge>
                      {item.rating !== null ? (
                        <span className="inline-flex items-center gap-0.5 text-yale-blue">
                          <span className="sr-only">
                            {t.testimonials.ratingSr(item.rating)}
                          </span>
                          {Array.from({ length: item.rating }).map((_, i) => (
                            <Star
                              key={i}
                              className="h-3.5 w-3.5 fill-current"
                              aria-hidden="true"
                            />
                          ))}
                        </span>
                      ) : null}
                    </div>
                    {item.client_designation ? (
                      <p className="text-xs text-ink-muted">
                        {item.client_designation}
                      </p>
                    ) : null}
                    <p className="mt-1.5 line-clamp-2 text-sm text-ink-muted">
                      {item.content}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-1.5">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={idx === 0 || isReordering}
                    onClick={() => void handleMove(idx, -1)}
                    aria-label={t.testimonials.moveUp}
                  >
                    <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={idx === testimonials.length - 1 || isReordering}
                    onClick={() => void handleMove(idx, 1)}
                    aria-label={t.testimonials.moveDown}
                  >
                    <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                  </Button>

                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={rowBusy}
                    onClick={() => void handleTogglePublish(item)}
                  >
                    {rowBusy ? (
                      <Loader2
                        className="h-3.5 w-3.5 animate-spin"
                        aria-hidden="true"
                      />
                    ) : null}
                    {item.is_published
                      ? t.testimonials.unpublishBtn
                      : t.testimonials.publishBtn}
                  </Button>

                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={rowBusy}
                    onClick={() => startEdit(item)}
                  >
                    <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                    {t.common.edit}
                  </Button>

                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    disabled={rowBusy}
                    onClick={() => void handleDelete(item)}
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
      )}
    </div>
  );
}

function TestimonialForm({
  editing,
  sessionToken,
  defaultSortOrder,
  onSaved,
  onCancel,
}: {
  editing: TestimonialRow | null;
  sessionToken: number;
  defaultSortOrder: number;
  onSaved: (sessionToken: number) => void;
  onCancel: () => void;
}) {
  const { t } = useAdminI18n();
  const toast = useToast();

  const [imageUrl, setImageUrl] = useState<string | null>(
    editing?.client_image_url ?? null
  );
  const [thumbUrl, setThumbUrl] = useState<string | null>(
    editing?.client_image_url ?? null
  );
  const [sortOrder, setSortOrder] = useState<string>(
    String(editing?.sort_order ?? defaultSortOrder)
  );
  const [isPublished, setIsPublished] = useState<boolean>(
    editing ? editing.is_published : false
  );
  const [isUploading, setIsUploading] = useState(false);
  const [isSaving, startSave] = useTransition();

  useEffect(() => {
    if (!editing) return;
    setIsPublished(editing.is_published);
  }, [editing?.id, editing?.is_published]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!editing) return;
    setSortOrder(String(editing.sort_order));
  }, [editing?.id, editing?.sort_order]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const targetId = editing?.id ?? null;
    const initiatedSession = sessionToken;

    startSave(async () => {
      const res = targetId
        ? await updateTestimonialAction(targetId, {}, formData)
        : await createTestimonialAction({}, formData);

      if (res.error) {
        toast.error(res.error);
        return;
      }
      if (res.success) toast.success(res.success);
      onSaved(initiatedSession);
    });
  };

  return (
    <Card className="border-dust-grey bg-white p-6">
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-lg font-semibold text-graphite">
          {editing ? t.testimonials.editTitle : t.testimonials.addTitle}
        </h2>
        {editing ? (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={isSaving}
            onClick={onCancel}
          >
            <X className="h-4 w-4" aria-hidden="true" />
            {t.common.cancel}
          </Button>
        ) : null}
      </div>

      <form onSubmit={handleSubmit} className="mt-4 space-y-5">
        <input
          type="hidden"
          name="client_image_url"
          value={thumbUrl || imageUrl || ""}
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="tst-name"
              className="mb-1.5 block text-sm font-medium text-graphite"
            >
              {t.testimonials.nameLabel}
            </label>
            <Input
              id="tst-name"
              name="client_name"
              required
              maxLength={120}
              disabled={isSaving}
              defaultValue={editing?.client_name ?? ""}
              placeholder={t.testimonials.namePlaceholder}
            />
          </div>

          <div>
            <label
              htmlFor="tst-designation"
              className="mb-1.5 block text-sm font-medium text-graphite"
            >
              {t.testimonials.designationLabel}
            </label>
            <Input
              id="tst-designation"
              name="client_designation"
              maxLength={120}
              disabled={isSaving}
              defaultValue={editing?.client_designation ?? ""}
              placeholder={t.testimonials.designationPlaceholder}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="tst-rating"
              className="mb-1.5 block text-sm font-medium text-graphite"
            >
              {t.testimonials.ratingLabel}
            </label>
            <select
              id="tst-rating"
              name="rating"
              disabled={isSaving}
              defaultValue={editing?.rating ? String(editing.rating) : ""}
              className="min-h-11 w-full rounded-[var(--radius-sm)] border border-border-strong bg-surface px-3.5 py-2.5 text-sm text-ink focus:border-accent focus:outline-none"
            >
              <option value="">{t.testimonials.ratingNone}</option>
              {[5, 4, 3, 2, 1].map((n) => (
                <option key={n} value={String(n)}>
                  {n} / 5
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="tst-order"
              className="mb-1.5 block text-sm font-medium text-graphite"
            >
              {t.testimonials.orderLabel}
            </label>
            <Input
              id="tst-order"
              name="sort_order"
              type="number"
              min={0}
              disabled={isSaving}
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value)}
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="tst-content"
            className="mb-1.5 block text-sm font-medium text-graphite"
          >
            {t.testimonials.contentLabel}
          </label>
          <Textarea
            id="tst-content"
            name="content"
            required
            maxLength={2000}
            disabled={isSaving}
            defaultValue={editing?.content ?? ""}
            placeholder={t.testimonials.contentPlaceholder}
          />
        </div>

        <div>
          <p className="mb-2 text-sm font-medium text-graphite">
            {t.testimonials.imageLabel}
          </p>
          <SingleImagePicker
            imageUrl={imageUrl}
            thumbUrl={thumbUrl}
            disabled={isSaving}
            onUploadingChange={setIsUploading}
            onChange={(next) => {
              setImageUrl(next.imageUrl);
              setThumbUrl(next.thumbUrl);
            }}
          />
        </div>

        <div className="flex items-center gap-2.5">
          <input
            id="tst-publish"
            name="is_published"
            type="checkbox"
            disabled={isSaving}
            checked={isPublished}
            onChange={(e) => setIsPublished(e.target.checked)}
            className="h-4 w-4 rounded border-border-strong text-yale-blue"
          />
          <label
            htmlFor="tst-publish"
            className="text-sm font-medium text-graphite"
          >
            {t.testimonials.publishLabel}
          </label>
        </div>

        <Button
          type="submit"
          variant="primary"
          size="md"
          disabled={isSaving || isUploading}
        >
          {isSaving ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              {t.common.saving}
            </>
          ) : editing ? (
            <>
              <Save className="h-4 w-4" aria-hidden="true" />
              {t.testimonials.updateButton}
            </>
          ) : (
            <>
              <Plus className="h-4 w-4" aria-hidden="true" />
              {t.testimonials.addButton}
            </>
          )}
        </Button>
      </form>
    </Card>
  );
}
