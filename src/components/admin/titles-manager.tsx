"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import {
  ArrowDown,
  ArrowUp,
  Briefcase,
  Eye,
  EyeOff,
  Loader2,
  Pencil,
  Plus,
  Save,
  Trash2,
  X,
} from "lucide-react";
import {
  createTitleAction,
  deleteTitleAction,
  reorderTitlesAction,
  toggleTitleVisibilityAction,
  updateTitleAction,
} from "@/app/admin/titles/actions";
import { useAdminI18n } from "@/components/admin/admin-i18n-provider";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import type { ProfessionalTitleRow } from "@/types/database";

export function TitlesManager({
  initialTitles,
}: {
  initialTitles: ProfessionalTitleRow[];
}) {
  const { t } = useAdminI18n();
  const toast = useToast();

  const [titles, setTitles] = useState<ProfessionalTitleRow[]>(initialTitles);
  const [editing, setEditing] = useState<ProfessionalTitleRow | null>(null);
  const latestInitialTitlesRef = useRef(initialTitles);
  const initialVersionRef = useRef(0);
  const editSessionRef = useRef(0);
  const [editSession, setEditSession] = useState(0);
  const [formResetNonce, setFormResetNonce] = useState(0);
  const [busyIds, setBusyIds] = useState<string[]>([]);
  const [isReordering, setIsReordering] = useState(false);

  useEffect(() => {
    latestInitialTitlesRef.current = initialTitles;
    initialVersionRef.current += 1;
    setTitles(initialTitles);
    setEditing((current) => {
      if (!current) return null;
      const updated = initialTitles.find((item) => item.id === current.id);
      if (!updated) return current;
      if (
        updated.is_visible === current.is_visible &&
        updated.sort_order === current.sort_order
      ) {
        return current;
      }
      return {
        ...current,
        is_visible: updated.is_visible,
        sort_order: updated.sort_order,
      };
    });
  }, [initialTitles]);

  const startEdit = (item: ProfessionalTitleRow) => {
    setEditSession(++editSessionRef.current);
    setEditing(item);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const cancelEdit = () => {
    setEditSession(++editSessionRef.current);
    setEditing(null);
    setFormResetNonce((n) => n + 1);
  };

  const handleSaved = (sessionToken: number) => {
    if (editSessionRef.current !== sessionToken) return;
    setEditSession(++editSessionRef.current);
    setEditing(null);
    setFormResetNonce((n) => n + 1);
  };

  const handleToggleVisible = async (item: ProfessionalTitleRow) => {
    setBusyIds((prev) => [...prev, item.id]);
    try {
      const nextVisible = !item.is_visible;
      const res = await toggleTitleVisibilityAction(item.id, nextVisible);
      if (res.error) toast.error(res.error);
      else if (res.success) {
        setEditing((current) =>
          current && current.id === item.id
            ? { ...current, is_visible: nextVisible }
            : current
        );
        toast.success(res.success);
      }
    } catch {
      toast.error(t.titles.messages.statusError);
    } finally {
      setBusyIds((prev) => prev.filter((id) => id !== item.id));
    }
  };

  const handleMove = async (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= titles.length || isReordering) return;

    const previous = titles;
    const initiatedVersion = initialVersionRef.current;
    const next = [...titles];
    const [moved] = next.splice(index, 1);
    next.splice(target, 0, moved);
    setTitles(next);
    setIsReordering(true);

    const restoreAfterReorderFailure = () => {
      if (initialVersionRef.current !== initiatedVersion) {
        setTitles(latestInitialTitlesRef.current);
      } else {
        setTitles(previous);
      }
    };

    try {
      const res = await reorderTitlesAction(next.map((item) => item.id));
      if (res.error) {
        restoreAfterReorderFailure();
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
      restoreAfterReorderFailure();
      toast.error(t.titles.messages.reorderError);
    } finally {
      setIsReordering(false);
    }
  };

  const handleDelete = async (item: ProfessionalTitleRow) => {
    if (!window.confirm(t.titles.confirmDelete(item.title_bn))) return;
    const initiatedSession = editSessionRef.current;
    const wasEditing = editing?.id === item.id;
    setBusyIds((prev) => [...prev, item.id]);
    try {
      const res = await deleteTitleAction(item.id);
      if (res.error) toast.error(res.error);
      else if (res.success) {
        if (wasEditing && editSessionRef.current === initiatedSession) {
          cancelEdit();
        }
        toast.success(res.success);
      }
    } catch {
      toast.error(t.titles.messages.deleteError);
    } finally {
      setBusyIds((prev) => prev.filter((id) => id !== item.id));
    }
  };

  return (
    <div className="space-y-6">
      <TitleForm
        key={editing ? `edit-${editing.id}` : `new-${formResetNonce}`}
        editing={editing}
        sessionToken={editSession}
        defaultSortOrder={titles.length}
        externalBusy={isReordering || busyIds.length > 0}
        onSaved={handleSaved}
        onCancel={cancelEdit}
      />

      {titles.length === 0 ? (
        <Card className="border-dashed border-dust-grey bg-white p-10 text-center text-sm text-ink-muted">
          {t.titles.empty}
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-3">
          {titles.map((item, idx) => {
            const rowBusy = busyIds.includes(item.id);
            return (
              <Card
                key={item.id}
                className="flex flex-col gap-3 border-dust-grey bg-white p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--radius-sm)] border border-dust-grey bg-surface-muted text-stormy-teal">
                    <Briefcase className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-semibold text-graphite">{item.title_bn}</p>
                      <Badge variant={item.is_visible ? "success" : "neutral"}>
                        {item.is_visible ? t.titles.visibleBadge : t.titles.hiddenBadge}
                      </Badge>
                    </div>
                    {item.title_en ? (
                      <p className="text-xs text-ink-muted">{item.title_en}</p>
                    ) : null}
                  </div>
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-1.5">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={idx === 0 || isReordering}
                    onClick={() => void handleMove(idx, -1)}
                    aria-label={t.titles.moveUp}
                  >
                    <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={idx === titles.length - 1 || isReordering}
                    onClick={() => void handleMove(idx, 1)}
                    aria-label={t.titles.moveDown}
                  >
                    <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={rowBusy}
                    onClick={() => void handleToggleVisible(item)}
                  >
                    {rowBusy ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                    ) : item.is_visible ? (
                      <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    {item.is_visible ? t.titles.hideBtn : t.titles.showBtn}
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
                    aria-label={t.common.delete}
                    onClick={() => void handleDelete(item)}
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

function TitleForm({
  editing,
  sessionToken,
  defaultSortOrder,
  externalBusy,
  onSaved,
  onCancel,
}: {
  editing: ProfessionalTitleRow | null;
  sessionToken: number;
  defaultSortOrder: number;
  externalBusy: boolean;
  onSaved: (sessionToken: number) => void;
  onCancel: () => void;
}) {
  const { t } = useAdminI18n();
  const toast = useToast();

  const [sortOrder, setSortOrder] = useState(
    String(editing?.sort_order ?? defaultSortOrder)
  );
  const [isVisible, setIsVisible] = useState(editing ? editing.is_visible : true);
  const [isSaving, startSave] = useTransition();

  useEffect(() => {
    if (!editing) return;
    setIsVisible(editing.is_visible);
  }, [editing?.id, editing?.is_visible]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!editing) return;
    setSortOrder(String(editing.sort_order));
  }, [editing?.id, editing?.sort_order]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (externalBusy) return;
    const formData = new FormData(event.currentTarget);
    const targetId = editing?.id ?? null;
    const initiatedSession = sessionToken;

    startSave(async () => {
      try {
        const res = targetId
          ? await updateTitleAction(targetId, {}, formData)
          : await createTitleAction({}, formData);

        if (res.error) {
          toast.error(res.error);
          return;
        }
        if (res.success) toast.success(res.success);
        onSaved(initiatedSession);
      } catch {
        toast.error(
          targetId ? t.titles.messages.updateError : t.titles.messages.createError
        );
      }
    });
  };

  return (
    <Card className="border-dust-grey bg-white p-6">
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-lg font-semibold text-graphite">
          {editing ? t.titles.editTitle : t.titles.addTitle}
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

      <form onSubmit={handleSubmit} className="mt-4 space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="title-bn" className="mb-1.5 block text-sm font-medium text-graphite">
              {t.titles.bnLabel}
            </label>
            <Input
              id="title-bn"
              name="title_bn"
              required
              maxLength={120}
              disabled={isSaving}
              defaultValue={editing?.title_bn ?? ""}
              placeholder={t.titles.bnPlaceholder}
            />
          </div>
          <div>
            <label htmlFor="title-en" className="mb-1.5 block text-sm font-medium text-graphite">
              {t.titles.enLabel}
            </label>
            <Input
              id="title-en"
              name="title_en"
              maxLength={120}
              disabled={isSaving}
              defaultValue={editing?.title_en ?? ""}
              placeholder={t.titles.enPlaceholder}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:items-end">
          <div>
            <label htmlFor="title-order" className="mb-1.5 block text-sm font-medium text-graphite">
              {t.titles.orderLabel}
            </label>
            <Input
              id="title-order"
              name="sort_order"
              type="number"
              min={0}
              disabled={isSaving}
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value)}
            />
          </div>

          <label className="flex min-h-11 cursor-pointer items-center gap-2.5 text-sm font-medium text-graphite">
            <input
              name="is_visible"
              type="checkbox"
              disabled={isSaving}
              checked={isVisible}
              onChange={(e) => setIsVisible(e.target.checked)}
              className="h-4 w-4 rounded border-border-strong text-yale-blue"
            />
            {t.titles.visibleLabel}
          </label>
        </div>

        <Button type="submit" variant="primary" size="md" disabled={isSaving || externalBusy}>
          {isSaving ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              {t.common.saving}
            </>
          ) : editing ? (
            <>
              <Save className="h-4 w-4" aria-hidden="true" />
              {t.titles.updateButton}
            </>
          ) : (
            <>
              <Plus className="h-4 w-4" aria-hidden="true" />
              {t.titles.addButton}
            </>
          )}
        </Button>
      </form>
    </Card>
  );
}
