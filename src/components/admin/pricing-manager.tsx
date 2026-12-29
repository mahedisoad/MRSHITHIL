"use client";

import { useEffect, useState, useTransition } from "react";
import {
  ArrowDown,
  ArrowUp,
  Loader2,
  Pencil,
  Plus,
  Save,
  Star,
  Trash2,
  X,
} from "lucide-react";
import {
  createPricingAction,
  deletePricingAction,
  reorderPricingAction,
  togglePricingActiveAction,
  togglePricingFeaturedAction,
  updatePricingAction,
} from "@/app/admin/pricing/actions";
import { useAdminI18n } from "@/components/admin/admin-i18n-provider";
import { SingleImagePicker } from "@/components/admin/single-image-picker";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { formatBdt } from "@/lib/format";
import type { PricingPackageRow } from "@/types/database";

export function PricingManager({
  initialPackages,
}: {
  initialPackages: PricingPackageRow[];
}) {
  const { t } = useAdminI18n();
  const toast = useToast();

  const [packages, setPackages] = useState<PricingPackageRow[]>(initialPackages);
  const [editing, setEditing] = useState<PricingPackageRow | null>(null);
  const [formResetNonce, setFormResetNonce] = useState(0);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [isTransitionPending, startTransition] = useTransition();

  useEffect(() => {
    setPackages(initialPackages);
  }, [initialPackages]);

  const startEdit = (pkg: PricingPackageRow) => {
    setEditing(pkg);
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

  const handleToggleActive = (pkg: PricingPackageRow) => {
    setBusyId(pkg.id);
    startTransition(async () => {
      const res = await togglePricingActiveAction(pkg.id, !pkg.is_active);
      setBusyId(null);
      if (res.error) toast.error(res.error);
      else if (res.success) {
        toast.success(res.success);
      }
    });
  };

  const handleToggleFeatured = (pkg: PricingPackageRow) => {
    setBusyId(pkg.id);
    startTransition(async () => {
      const res = await togglePricingFeaturedAction(pkg.id, !pkg.is_featured);
      setBusyId(null);
      if (res.error) toast.error(res.error);
      else if (res.success) {
        toast.success(res.success);
      }
    });
  };

  const handleMove = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= packages.length) return;
    const previous = packages;
    const next = [...packages];
    const [moved] = next.splice(index, 1);
    next.splice(target, 0, moved);
    setPackages(next);

    startTransition(async () => {
      const res = await reorderPricingAction(next.map((p) => p.id));
      if (res.error) {
        setPackages(previous);
        toast.error(res.error);
      } else if (res.success) {
        toast.success(res.success);
      }
    });
  };

  const handleDelete = (pkg: PricingPackageRow) => {
    const confirmed = window.confirm(t.pricing.confirmDelete(pkg.name));
    if (!confirmed) return;
    setBusyId(pkg.id);
    startTransition(async () => {
      const res = await deletePricingAction(pkg.id);
      setBusyId(null);
      if (res.error) toast.error(res.error);
      else if (res.success) {
        if (editing?.id === pkg.id) cancelEdit();
        toast.success(res.success);
      }
    });
  };

  return (
    <div className="space-y-6">
      <PricingForm
        key={editing ? `edit-${editing.id}` : `new-${formResetNonce}`}
        editing={editing}
        defaultSortOrder={packages.length}
        onSaved={handleSaved}
        onCancel={cancelEdit}
      />

      {packages.length === 0 ? (
        <Card className="border-dashed border-dust-grey bg-white p-10 text-center text-sm text-ink-muted">
          {t.pricing.empty}
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {packages.map((pkg, idx) => {
            const rowBusy = isTransitionPending && busyId === pkg.id;
            return (
              <Card
                key={pkg.id}
                className="flex flex-col gap-4 border-dust-grey bg-white p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-base font-semibold text-graphite">
                      {pkg.name}
                    </p>
                    <Badge variant={pkg.is_active ? "success" : "neutral"}>
                      {pkg.is_active
                        ? t.pricing.activeBadge
                        : t.pricing.inactiveBadge}
                    </Badge>
                    {pkg.is_featured ? (
                      <Badge variant="warning">{t.pricing.featuredBadge}</Badge>
                    ) : null}
                  </div>
                  <p className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink-muted">
                    <span className="font-semibold text-yale-blue">
                      {formatBdt(Number(pkg.price_bdt))}
                    </span>
                    {pkg.revisions ? (
                      <span>
                        {t.pricing.revisionsPrefix} {pkg.revisions}
                      </span>
                    ) : null}
                    {pkg.delivery_time ? (
                      <span>
                        {t.pricing.deliveryPrefix} {pkg.delivery_time}
                      </span>
                    ) : null}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={idx === 0 || isTransitionPending}
                    onClick={() => handleMove(idx, -1)}
                    aria-label={t.pricing.moveUp}
                  >
                    <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={idx === packages.length - 1 || isTransitionPending}
                    onClick={() => handleMove(idx, 1)}
                    aria-label={t.pricing.moveDown}
                  >
                    <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                  </Button>

                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={rowBusy}
                    onClick={() => handleToggleActive(pkg)}
                  >
                    {rowBusy ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                    ) : null}
                    {pkg.is_active
                      ? t.pricing.deactivateBtn
                      : t.pricing.activateBtn}
                  </Button>

                  <Button
                    type="button"
                    variant={pkg.is_featured ? "secondary" : "outline"}
                    size="sm"
                    disabled={rowBusy}
                    onClick={() => handleToggleFeatured(pkg)}
                  >
                    <Star
                      className={
                        pkg.is_featured
                          ? "h-3.5 w-3.5 fill-current"
                          : "h-3.5 w-3.5"
                      }
                      aria-hidden="true"
                    />
                    {pkg.is_featured
                      ? t.pricing.featuredBtn
                      : t.pricing.featureBtn}
                  </Button>

                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={rowBusy}
                    onClick={() => startEdit(pkg)}
                  >
                    <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                    {t.common.edit}
                  </Button>

                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    disabled={rowBusy}
                    onClick={() => handleDelete(pkg)}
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

function PricingForm({
  editing,
  defaultSortOrder,
  onSaved,
  onCancel,
}: {
  editing: PricingPackageRow | null;
  defaultSortOrder: number;
  onSaved: () => void;
  onCancel: () => void;
}) {
  const { t } = useAdminI18n();
  const toast = useToast();

  const [features, setFeatures] = useState<string[]>(() =>
    editing && editing.features.length > 0 ? editing.features : [""]
  );
  const [imageUrl, setImageUrl] = useState<string | null>(
    editing?.image_url ?? null
  );
  const [thumbUrl, setThumbUrl] = useState<string | null>(
    editing?.thumb_url ?? null
  );
  const [isActiveVal, setIsActiveVal] = useState(
    editing ? editing.is_active : true
  );
  const [isFeaturedVal, setIsFeaturedVal] = useState(
    editing ? editing.is_featured : false
  );
  const [isUploading, setIsUploading] = useState(false);
  const [isSaving, startSave] = useTransition();

  const serializedFeatures = JSON.stringify(
    features.map((f) => f.trim()).filter(Boolean)
  );

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const targetId = editing?.id ?? null;

    startSave(async () => {
      const res = targetId
        ? await updatePricingAction(targetId, {}, formData)
        : await createPricingAction({}, formData);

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
          {editing ? t.pricing.editTitle : t.pricing.addTitle}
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
        <input type="hidden" name="features_json" value={serializedFeatures} />
        <input type="hidden" name="image_url" value={imageUrl ?? ""} />
        <input type="hidden" name="thumb_url" value={thumbUrl ?? ""} />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label
              htmlFor="pkg-name"
              className="mb-1.5 block text-sm font-medium text-graphite"
            >
              {t.pricing.nameLabel}
            </label>
            <Input
              id="pkg-name"
              name="name"
              required
              disabled={isSaving}
              defaultValue={editing?.name ?? ""}
              placeholder={t.pricing.namePlaceholder}
            />
          </div>

          <div>
            <label
              htmlFor="pkg-price"
              className="mb-1.5 block text-sm font-medium text-graphite"
            >
              {t.pricing.priceLabel}
            </label>
            <Input
              id="pkg-price"
              name="price_bdt"
              type="number"
              min={0}
              step="1"
              required
              disabled={isSaving}
              defaultValue={editing?.price_bdt ?? ""}
              placeholder={t.pricing.pricePlaceholder}
            />
          </div>

          <div>
            <label
              htmlFor="pkg-order"
              className="mb-1.5 block text-sm font-medium text-graphite"
            >
              {t.pricing.orderLabel}
            </label>
            <Input
              id="pkg-order"
              name="sort_order"
              type="number"
              min={0}
              disabled={isSaving}
              defaultValue={editing?.sort_order ?? defaultSortOrder}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="pkg-revisions"
              className="mb-1.5 block text-sm font-medium text-graphite"
            >
              {t.pricing.revisionsLabel}
            </label>
            <Input
              id="pkg-revisions"
              name="revisions"
              disabled={isSaving}
              defaultValue={editing?.revisions ?? ""}
              placeholder={t.pricing.revisionsPlaceholder}
            />
          </div>

          <div>
            <label
              htmlFor="pkg-delivery"
              className="mb-1.5 block text-sm font-medium text-graphite"
            >
              {t.pricing.deliveryLabel}
            </label>
            <Input
              id="pkg-delivery"
              name="delivery_time"
              disabled={isSaving}
              defaultValue={editing?.delivery_time ?? ""}
              placeholder={t.pricing.deliveryPlaceholder}
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="pkg-short"
            className="mb-1.5 block text-sm font-medium text-graphite"
          >
            {t.pricing.shortDescLabel}
          </label>
          <Textarea
            id="pkg-short"
            name="short_description"
            disabled={isSaving}
            className="min-h-20"
            defaultValue={editing?.short_description ?? ""}
            placeholder={t.pricing.shortDescPlaceholder}
          />
        </div>

        <div className="space-y-3 border-t border-dust-grey pt-4">
          <div className="flex items-center justify-between gap-2">
            <p className="text-sm font-medium text-graphite">
              {t.pricing.featuresLabel}
            </p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={isSaving}
              onClick={() => setFeatures((prev) => [...prev, ""])}
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              {t.pricing.addFeature}
            </Button>
          </div>
          {features.map((feat, idx) => (
            <div key={idx} className="flex items-center gap-2">
              <Input
                value={feat}
                disabled={isSaving}
                placeholder={t.pricing.featurePlaceholder}
                onChange={(e) =>
                  setFeatures((prev) =>
                    prev.map((row, i) => (i === idx ? e.target.value : row))
                  )
                }
              />
              <Button
                type="button"
                variant="ghost"
                size="sm"
                disabled={isSaving}
                aria-label={t.pricing.removeFeature}
                onClick={() =>
                  setFeatures((prev) =>
                    prev.length === 1 ? [""] : prev.filter((_, i) => i !== idx)
                  )
                }
              >
                <Trash2 className="h-4 w-4 text-danger" aria-hidden="true" />
              </Button>
            </div>
          ))}
        </div>

        <div>
          <p className="mb-2 text-sm font-medium text-graphite">
            {t.pricing.imageLabel}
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

        <div className="space-y-2.5">
          <div className="flex items-center gap-2.5">
            <input
              id="pkg-active"
              name="is_active"
              type="checkbox"
              disabled={isSaving}
              checked={isActiveVal}
              onChange={(e) => setIsActiveVal(e.target.checked)}
              className="h-4 w-4 rounded border-border-strong text-yale-blue"
            />
            <label
              htmlFor="pkg-active"
              className="text-sm font-medium text-graphite"
            >
              {t.pricing.activeLabel}
            </label>
          </div>

          <div className="flex items-center gap-2.5">
            <input
              id="pkg-featured"
              name="is_featured"
              type="checkbox"
              disabled={isSaving}
              checked={isFeaturedVal}
              onChange={(e) => setIsFeaturedVal(e.target.checked)}
              className="h-4 w-4 rounded border-border-strong text-yale-blue"
            />
            <label
              htmlFor="pkg-featured"
              className="text-sm font-medium text-graphite"
            >
              {t.pricing.featuredLabel}
            </label>
          </div>

          {isFeaturedVal && !isActiveVal ? (
            <p className="rounded-[var(--radius-sm)] border border-yale-blue/25 bg-yale-blue/10 px-3 py-2 text-xs text-yale-blue">
              {t.pricing.featuredInactiveWarning}
            </p>
          ) : null}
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
              {t.pricing.updateButton}
            </>
          ) : (
            <>
              <Plus className="h-4 w-4" aria-hidden="true" />
              {t.pricing.addButton}
            </>
          )}
        </Button>
      </form>
    </Card>
  );
}
