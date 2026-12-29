"use client";

import { useActionState, useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowDown,
  ArrowUp,
  Loader2,
  Pencil,
  Plus,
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
  type PricingActionState,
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

const initialState: PricingActionState = {};

export function PricingManager({
  initialPackages,
}: {
  initialPackages: PricingPackageRow[];
}) {
  const { t } = useAdminI18n();
  const router = useRouter();
  const toast = useToast();
  const formRef = useRef<HTMLFormElement>(null);

  const [packages, setPackages] = useState<PricingPackageRow[]>(initialPackages);
  const [editing, setEditing] = useState<PricingPackageRow | null>(null);
  const [features, setFeatures] = useState<string[]>([""]);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [thumbUrl, setThumbUrl] = useState<string | null>(null);
  const [isActiveVal, setIsActiveVal] = useState(true);
  const [isFeaturedVal, setIsFeaturedVal] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [isTransitionPending, startTransition] = useTransition();

  useEffect(() => {
    setPackages(initialPackages);
  }, [initialPackages]);

  const boundAction = editing
    ? updatePricingAction.bind(null, editing.id)
    : createPricingAction;

  const [state, formAction, isSaving] = useActionState(boundAction, initialState);

  useEffect(() => {
    if (state.error) {
      toast.error(state.error);
    } else if (state.success) {
      toast.success(state.success);
      if (editing) {
        setEditing(null);
      } else {
        formRef.current?.reset();
      }
      setFeatures([""]);
      setImageUrl(null);
      setThumbUrl(null);
      setIsActiveVal(true);
      setIsFeaturedVal(false);
      router.refresh();
    }
  }, [state, toast, editing, router]);

  const startEdit = (pkg: PricingPackageRow) => {
    setEditing(pkg);
    setFeatures(pkg.features.length > 0 ? pkg.features : [""]);
    setImageUrl(pkg.image_url);
    setThumbUrl(pkg.thumb_url);
    setIsActiveVal(pkg.is_active);
    setIsFeaturedVal(pkg.is_featured);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const cancelEdit = () => {
    setEditing(null);
    setFeatures([""]);
    setImageUrl(null);
    setThumbUrl(null);
    setIsActiveVal(true);
    setIsFeaturedVal(false);
    formRef.current?.reset();
  };

  const handleToggleActive = (pkg: PricingPackageRow) => {
    setBusyId(pkg.id);
    startTransition(async () => {
      const res = await togglePricingActiveAction(pkg.id, !pkg.is_active);
      setBusyId(null);
      if (res.error) toast.error(res.error);
      else if (res.success) {
        toast.success(res.success);
        router.refresh();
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
        router.refresh();
      }
    });
  };

  const handleMove = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= packages.length) return;
    const next = [...packages];
    const [moved] = next.splice(index, 1);
    next.splice(target, 0, moved);
    setPackages(next);

    startTransition(async () => {
      const res = await reorderPricingAction(next.map((p) => p.id));
      if (res.error) toast.error(res.error);
      else if (res.success) {
        toast.success(res.success);
        router.refresh();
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
        router.refresh();
      }
    });
  };

  const serializedFeatures = JSON.stringify(
    features.map((f) => f.trim()).filter(Boolean)
  );

  return (
    <div className="space-y-6">
      <Card className="border-dust-grey bg-white p-6">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-lg font-semibold text-graphite">
            {editing ? t.pricing.editTitle : t.pricing.addTitle}
          </h2>
          {editing ? (
            <Button type="button" variant="ghost" size="sm" onClick={cancelEdit}>
              <X className="h-4 w-4" aria-hidden="true" />
              {t.common.cancel}
            </Button>
          ) : null}
        </div>

        <form
          key={editing?.id ?? "new"}
          ref={formRef}
          action={formAction}
          className="mt-4 space-y-5"
        >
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
                defaultValue={editing?.sort_order ?? packages.length}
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

          {/* Dynamic Features List */}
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

          <Button type="submit" variant="primary" size="md" disabled={isSaving}>
            {isSaving ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                {t.common.saving}
              </>
            ) : (
              <>
                <Plus className="h-4 w-4" aria-hidden="true" />
                {editing ? t.pricing.updateButton : t.pricing.addButton}
              </>
            )}
          </Button>
        </form>
      </Card>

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
