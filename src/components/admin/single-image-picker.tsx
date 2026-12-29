"use client";

import { useState } from "react";
import { ImagePlus, Loader2, Trash2 } from "lucide-react";
import { useAdminI18n } from "@/components/admin/admin-i18n-provider";
import { compressImageToWebpPair } from "@/lib/media/webp";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";

interface UploadApiResponse {
  media?: {
    public_url: string;
    thumb_url: string | null;
  };
  error?: string;
}

export function SingleImagePicker({
  imageUrl,
  thumbUrl,
  onChange,
  onUploadingChange,
  disabled = false,
}: {
  imageUrl: string | null;
  thumbUrl: string | null;
  onChange: (next: { imageUrl: string | null; thumbUrl: string | null }) => void;
  onUploadingChange?: (uploading: boolean) => void;
  disabled?: boolean;
}) {
  const { t } = useAdminI18n();
  const toast = useToast();
  const [uploading, setUploading] = useState(false);

  const setUploadState = (next: boolean) => {
    setUploading(next);
    onUploadingChange?.(next);
  };

  const handleFileChange = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setUploadState(true);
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

      let payload: UploadApiResponse | null = null;
      try {
        payload = (await res.json()) as UploadApiResponse;
      } catch {
        payload = null;
      }

      if (!res.ok || !payload?.media) {
        throw new Error(payload?.error || t.imagePicker.uploadFailed);
      }

      onChange({
        imageUrl: payload.media.public_url,
        thumbUrl: payload.media.thumb_url,
      });
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : t.imagePicker.uploadFailed
      );
    } finally {
      setUploadState(false);
    }
  };

  const preview = thumbUrl || imageUrl;

  return (
    <div className="space-y-3">
      {preview ? (
        <div className="flex items-center gap-4">
          <div className="h-20 w-32 overflow-hidden rounded-[var(--radius-sm)] border border-dust-grey bg-surface-muted">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={preview}
              alt="Preview"
              className="h-full w-full object-cover"
            />
          </div>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={disabled || uploading}
            onClick={() => onChange({ imageUrl: null, thumbUrl: null })}
            className="text-danger hover:bg-danger/10 hover:text-danger"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            {t.imagePicker.removeBtn}
          </Button>
        </div>
      ) : null}

      <div className="flex flex-wrap items-center gap-3">
        <label
          className={`inline-flex min-h-10 items-center justify-center gap-2 rounded-[var(--radius-sm)] border border-yale-blue/40 bg-white px-4 py-2 text-sm font-medium text-yale-blue transition-colors ${
            disabled || uploading
              ? "cursor-not-allowed opacity-60"
              : "cursor-pointer hover:border-stormy-teal hover:bg-surface-muted hover:text-stormy-teal"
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
            disabled={disabled || uploading}
            onChange={handleFileChange}
            className="sr-only"
          />
        </label>
        <span className="text-xs text-ink-muted">{t.imagePicker.help}</span>
      </div>
    </div>
  );
}
