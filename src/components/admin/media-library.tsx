"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Copy, ImagePlus, Loader2, Trash2 } from "lucide-react";
import { deleteMediaFileAction } from "@/app/admin/media/actions";
import { useAdminI18n } from "@/components/admin/admin-i18n-provider";
import { compressImageToWebpPair } from "@/lib/media/webp";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import type { MediaFileWithUsage } from "@/lib/queries/admin-media";

function formatBytes(bytes: number | null): string {
  if (!bytes || bytes <= 0) return "—";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function MediaLibrary({
  files,
}: {
  files: MediaFileWithUsage[];
}) {
  const { t } = useAdminI18n();
  const toast = useToast();
  const router = useRouter();

  const [uploading, setUploading] = useState(false);
  const [busyIds, setBusyIds] = useState<string[]>([]);

  const handleUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setUploading(true);
    try {
      const compressed = await compressImageToWebpPair(file);
      const body = new FormData();
      body.append("file", compressed.mainBlob, compressed.fileName);
      body.append("thumb", compressed.thumbBlob, `thumb-${compressed.fileName}`);
      body.append("width", String(compressed.width));
      body.append("height", String(compressed.height));

      const res = await fetch("/api/admin/media/upload", {
        method: "POST",
        body,
      });

      let payload: { error?: string } | null = null;
      try {
        payload = (await res.json()) as { error?: string };
      } catch {
        payload = null;
      }

      if (!res.ok) {
        throw new Error(payload?.error || t.media.messages.uploadError);
      }

      toast.success(t.media.messages.uploaded);
      router.refresh();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : t.media.messages.uploadError
      );
    } finally {
      setUploading(false);
    }
  };

  const handleCopy = async (url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      toast.success(t.media.copiedUrl);
    } catch {
      toast.error(t.media.copyFailed);
    }
  };

  const handleDelete = async (file: MediaFileWithUsage) => {
    if (!window.confirm(t.media.confirmDelete(file.file_name))) return;
    setBusyIds((prev) => [...prev, file.id]);
    try {
      const res = await deleteMediaFileAction(file.id);
      if (res.error) toast.error(res.error);
      else if (res.success) toast.success(res.success);
    } catch {
      toast.error(t.media.messages.deleteError);
    } finally {
      setBusyIds((prev) => prev.filter((id) => id !== file.id));
    }
  };

  return (
    <div className="space-y-6">
      <Card className="flex flex-wrap items-center justify-between gap-4 border-dust-grey bg-white p-5">
        <div>
          <h3 className="text-base font-semibold text-graphite">
            {t.media.uploadTitle}
          </h3>
          <p className="mt-0.5 text-xs text-ink-muted">{t.imagePicker.help}</p>
        </div>
        <label
          className={`inline-flex min-h-10 items-center justify-center gap-2 rounded-[var(--radius-sm)] bg-yale-blue px-4 py-2 text-sm font-medium text-white transition-colors ${
            uploading
              ? "cursor-not-allowed opacity-60"
              : "cursor-pointer hover:bg-stormy-teal"
          }`}
        >
          {uploading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              {t.imagePicker.uploading}
            </>
          ) : (
            <>
              <ImagePlus className="h-4 w-4" aria-hidden="true" />
              {t.imagePicker.uploadBtn}
            </>
          )}
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            disabled={uploading}
            onChange={(e) => void handleUpload(e)}
            className="sr-only"
          />
        </label>
      </Card>

      {files.length === 0 ? (
        <Card className="border-dashed border-dust-grey bg-white p-10 text-center text-sm text-ink-muted">
          {t.media.empty}
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {files.map((file) => {
            const busy = busyIds.includes(file.id);
            const canDelete = file.usageCount === 0;
            return (
              <Card
                key={file.id}
                className="flex flex-col overflow-hidden border-dust-grey bg-white"
              >
                <div className="aspect-[4/3] w-full overflow-hidden bg-surface-muted">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={file.thumb_url || file.public_url}
                    alt={file.alt_text || file.file_name}
                    className="h-full w-full object-cover"
                    loading="lazy"
                  />
                </div>

                <div className="flex flex-1 flex-col gap-2.5 p-3.5">
                  <div className="flex items-start justify-between gap-2">
                    <p
                      className="truncate text-xs font-medium text-graphite"
                      title={file.file_name}
                    >
                      {file.file_name}
                    </p>
                    {file.usageCount === null ? (
                      <Badge variant="warning">{t.media.unknownUsageBadge}</Badge>
                    ) : file.usageCount > 0 ? (
                      <Badge variant="success">
                        {t.media.inUseBadge(file.usageCount)}
                      </Badge>
                    ) : (
                      <Badge variant="neutral">{t.media.unusedBadge}</Badge>
                    )}
                  </div>

                  <p className="text-[11px] text-ink-muted">
                    {file.width && file.height
                      ? `${file.width}×${file.height}px`
                      : "—"}{" "}
                    • {formatBytes(file.size_bytes)}
                  </p>

                  <div className="mt-auto flex items-center gap-2 pt-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="flex-1"
                      onClick={() => void handleCopy(file.public_url)}
                    >
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      {t.media.copyUrlBtn}
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      disabled={!canDelete || busy}
                      title={!canDelete ? t.media.inUseHint : t.media.deleteBtn}
                      aria-label={t.media.deleteBtn}
                      onClick={() => void handleDelete(file)}
                      className="text-danger hover:bg-danger/10 hover:text-danger disabled:opacity-40"
                    >
                      {busy ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                      ) : (
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                    </Button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
