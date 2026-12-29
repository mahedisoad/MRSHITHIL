"use client";

import { useEffect, useState, useTransition } from "react";
import {
  ArrowDown,
  ArrowUp,
  Loader2,
  Pencil,
  Plus,
  Save,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import {
  createServiceAction,
  deleteServiceAction,
  reorderServicesAction,
  toggleServiceActiveAction,
  updateServiceAction,
} from "@/app/admin/services/actions";
import { useAdminI18n } from "@/components/admin/admin-i18n-provider";
import { SingleImagePicker } from "@/components/admin/single-image-picker";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { toEnglishSlug } from "@/lib/utils/slug";
import { formatBdt } from "@/lib/format";
import type { ProjectCategoryRow, ServiceRow } from "@/types/database";

export function ServiceManager({
  initialServices,
  categories,
}: {
  initialServices: ServiceRow[];
  categories: ProjectCategoryRow[];
}) {
  const { t } = useAdminI18n();
  const toast = useToast();

  const [services, setServices] = useState<ServiceRow[]>(initialServices);
  const [editing, setEditing] = useState<ServiceRow | null>(null);
  const [formResetNonce, setFormResetNonce] = useState(0);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [isTransitionPending, startTransition] = useTransition();

  useEffect(() => {
    setServices(initialServices);
  }, [initialServices]);

  const startEdit = (service: ServiceRow) => {
    setEditing(service);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const cancelEdit = () => {
    setEditing(null);
    setFormResetNonce((n) => n + 1);
  };

  const handleSaved = () => {
    setEditing(null);
    setFormResetNonce((n) => n + 1);
  };

  const handleToggleActive = (service: ServiceRow) => {
    setBusyId(service.id);
    startTransition(async () => {
      const res = await toggleServiceActiveAction(service.id, !service.is_active);
      setBusyId(null);
      if (res.error) toast.error(res.error);
      else if (res.success) {
        toast.success(res.success);
      }
    });
  };

  const handleMove = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= services.length) return;
    const previous = services;
    const next = [...services];
    const [moved] = next.splice(index, 1);
    next.splice(target, 0, moved);
    setServices(next);

    startTransition(async () => {
      const res = await reorderServicesAction(next.map((s) => s.id));
      if (res.error) {
        setServices(previous);
        toast.error(res.error);
      } else if (res.success) {
        toast.success(res.success);
      }
    });
  };

  const handleDelete = (service: ServiceRow) => {
    const confirmed = window.confirm(t.services.confirmDelete(service.title));
    if (!confirmed) return;
    setBusyId(service.id);
    startTransition(async () => {
      const res = await deleteServiceAction(service.id);
      setBusyId(null);
      if (res.error) toast.error(res.error);
      else if (res.success) {
        if (editing?.id === service.id) cancelEdit();
        toast.success(res.success);
      }
    });
  };

  const categoryNameMap = new Map(categories.map((c) => [c.id, c.name]));

  return (
    <div className="space-y-6">
      <ServiceForm
        key={editing ? `edit-${editing.id}` : `new-${formResetNonce}`}
        editing={editing}
        categories={categories}
        defaultSortOrder={services.length}
        onSaved={handleSaved}
        onCancel={cancelEdit}
      />

      {services.length === 0 ? (
        <Card className="border-dashed border-dust-grey bg-white p-10 text-center text-sm text-ink-muted">
          {t.services.empty}
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {services.map((service, idx) => {
            const thumb = service.thumb_url || service.image_url;
            const rowBusy = isTransitionPending && busyId === service.id;
            const linkedCat = service.related_category_id
              ? categoryNameMap.get(service.related_category_id)
              : null;

            return (
              <Card
                key={service.id}
                className="flex flex-col gap-4 border-dust-grey bg-white p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5"
              >
                <div className="flex min-w-0 items-center gap-4">
                  <div className="flex h-14 w-20 shrink-0 items-center justify-center overflow-hidden rounded-[var(--radius-sm)] border border-dust-grey bg-surface-muted">
                    {thumb ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={thumb}
                        alt={service.title}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <Sparkles
                        className="h-5 w-5 text-stormy-teal"
                        aria-hidden="true"
                      />
                    )}
                  </div>

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="truncate text-base font-semibold text-graphite">
                        {service.title}
                      </p>
                      <Badge variant={service.is_active ? "success" : "neutral"}>
                        {service.is_active
                          ? t.services.activeBadge
                          : t.services.inactiveBadge}
                      </Badge>
                    </div>
                    <p className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-xs text-ink-muted">
                      <span>{service.slug}</span>
                      {service.starting_price !== null ? (
                        <span className="font-medium text-yale-blue">
                          {t.services.startingFrom}{" "}
                          {formatBdt(Number(service.starting_price))}
                        </span>
                      ) : null}
                      {linkedCat ? <span>• {linkedCat}</span> : null}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={idx === 0 || isTransitionPending}
                    onClick={() => handleMove(idx, -1)}
                    aria-label={t.services.moveUp}
                  >
                    <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={idx === services.length - 1 || isTransitionPending}
                    onClick={() => handleMove(idx, 1)}
                    aria-label={t.services.moveDown}
                  >
                    <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                  </Button>

                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={rowBusy}
                    onClick={() => handleToggleActive(service)}
                  >
                    {rowBusy ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                    ) : null}
                    {service.is_active
                      ? t.services.deactivateBtn
                      : t.services.activateBtn}
                  </Button>

                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={rowBusy}
                    onClick={() => startEdit(service)}
                  >
                    <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                    {t.common.edit}
                  </Button>

                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    disabled={rowBusy}
                    onClick={() => handleDelete(service)}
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

function ServiceForm({
  editing,
  categories,
  defaultSortOrder,
  onSaved,
  onCancel,
}: {
  editing: ServiceRow | null;
  categories: ProjectCategoryRow[];
  defaultSortOrder: number;
  onSaved: () => void;
  onCancel: () => void;
}) {
  const { t } = useAdminI18n();
  const toast = useToast();

  const [slug, setSlug] = useState(editing?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(Boolean(editing));
  const [imageUrl, setImageUrl] = useState<string | null>(
    editing?.image_url ?? null
  );
  const [thumbUrl, setThumbUrl] = useState<string | null>(
    editing?.thumb_url ?? null
  );
  const [isUploading, setIsUploading] = useState(false);
  const [isSaving, startSave] = useTransition();

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const targetId = editing?.id ?? null;

    startSave(async () => {
      const res = targetId
        ? await updateServiceAction(targetId, {}, formData)
        : await createServiceAction({}, formData);

      if (res.error) {
        toast.error(res.error);
        return;
      }
      if (res.success) {
        toast.success(res.success);
      }
      onSaved();
    });
  };

  return (
    <Card className="border-dust-grey bg-white p-6">
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-lg font-semibold text-graphite">
          {editing ? t.services.editTitle : t.services.addTitle}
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
        <input type="hidden" name="image_url" value={imageUrl ?? ""} />
        <input type="hidden" name="thumb_url" value={thumbUrl ?? ""} />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="svc-title"
              className="mb-1.5 block text-sm font-medium text-graphite"
            >
              {t.services.titleLabel}
            </label>
            <Input
              id="svc-title"
              name="title"
              required
              disabled={isSaving}
              defaultValue={editing?.title ?? ""}
              placeholder={t.services.titlePlaceholder}
              onChange={(e) => {
                if (!editing && !slugTouched) {
                  setSlug(toEnglishSlug(e.target.value));
                }
              }}
            />
          </div>

          <div>
            <label
              htmlFor="svc-slug"
              className="mb-1.5 block text-sm font-medium text-graphite"
            >
              {t.services.slugLabel}
            </label>
            <Input
              id="svc-slug"
              name="slug"
              required
              disabled={isSaving}
              value={slug}
              onChange={(e) => {
                setSlugTouched(true);
                setSlug(toEnglishSlug(e.target.value));
              }}
              placeholder={t.services.slugPlaceholder}
            />
            <p className="mt-1 text-xs text-ink-muted">{t.services.slugHelp}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label
              htmlFor="svc-price"
              className="mb-1.5 block text-sm font-medium text-graphite"
            >
              {t.services.priceLabel}
            </label>
            <Input
              id="svc-price"
              name="starting_price"
              type="number"
              min={0}
              step="1"
              disabled={isSaving}
              defaultValue={editing?.starting_price ?? ""}
              placeholder={t.services.pricePlaceholder}
            />
          </div>

          <div>
            <label
              htmlFor="svc-category"
              className="mb-1.5 block text-sm font-medium text-graphite"
            >
              {t.services.categoryLabel}
            </label>
            <select
              id="svc-category"
              name="related_category_id"
              disabled={isSaving}
              defaultValue={editing?.related_category_id ?? ""}
              className="min-h-11 w-full rounded-[var(--radius-sm)] border border-border-strong bg-surface px-3.5 py-2.5 text-sm text-ink focus:border-accent focus:outline-none"
            >
              <option value="">{t.services.categoryEmpty}</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="svc-order"
              className="mb-1.5 block text-sm font-medium text-graphite"
            >
              {t.services.orderLabel}
            </label>
            <Input
              id="svc-order"
              name="sort_order"
              type="number"
              min={0}
              disabled={isSaving}
              defaultValue={editing?.sort_order ?? defaultSortOrder}
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="svc-desc"
            className="mb-1.5 block text-sm font-medium text-graphite"
          >
            {t.services.descLabel}
          </label>
          <Textarea
            id="svc-desc"
            name="description"
            disabled={isSaving}
            defaultValue={editing?.description ?? ""}
            placeholder={t.services.descPlaceholder}
          />
        </div>

        <div>
          <p className="mb-2 text-sm font-medium text-graphite">
            {t.services.imageLabel}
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
            id="svc-active"
            name="is_active"
            type="checkbox"
            disabled={isSaving}
            defaultChecked={editing ? editing.is_active : true}
            className="h-4 w-4 rounded border-border-strong text-yale-blue"
          />
          <label
            htmlFor="svc-active"
            className="text-sm font-medium text-graphite"
          >
            {t.services.activeLabel}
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
              {t.services.updateButton}
            </>
          ) : (
            <>
              <Plus className="h-4 w-4" aria-hidden="true" />
              {t.services.addButton}
            </>
          )}
        </Button>
      </form>
    </Card>
  );
}
