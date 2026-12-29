"use client";

import { useState, useTransition } from "react";
import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  ImagePlus,
  Loader2,
  Star,
  Trash2,
} from "lucide-react";
import {
  attachProjectImageAction,
  deleteProjectImageAction,
  reorderProjectImagesAction,
  setProjectCoverImageAction,
  updateProjectImageAltAction,
} from "@/app/admin/projects/actions";
import { compressImageToWebpPair } from "@/lib/media/webp";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { ProjectImageRow } from "@/types/database";

export function ProjectGalleryManager({
  projectId,
  initialImages,
}: {
  projectId: string;
  initialImages: ProjectImageRow[];
}) {
  const [images, setImages] = useState<ProjectImageRow[]>(initialImages);
  const [uploading, setUploading] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleFilesSelected = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const fileList = event.target.files;
    if (!fileList || fileList.length === 0) return;

    const files = Array.from(fileList);
    event.target.value = "";
    setUploading(true);
    setErrorMessage(null);
    setStatusMessage(null);

    const added: ProjectImageRow[] = [];

    for (const file of files) {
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
        const payload = await res.json();

        if (!res.ok || !payload.media) {
          throw new Error(payload.error || "ছবি আপলোড ব্যর্থ হয়েছে।");
        }

        const attached = await attachProjectImageAction({
          projectId,
          mediaFileId: payload.media.id,
          imageUrl: payload.media.public_url,
          thumbUrl: payload.media.thumb_url,
          altText: "",
        });

        if (attached.error || !attached.image) {
          throw new Error(attached.error || "গ্যালারিতে যুক্ত করা যায়নি।");
        }

        added.push(attached.image);
      } catch (err) {
        setErrorMessage(
          err instanceof Error ? err.message : "ছবি আপলোডে সমস্যা হয়েছে।"
        );
      }
    }

    if (added.length > 0) {
      setImages((prev) => [...prev, ...added]);
      setStatusMessage(`${added.length}টি ছবি WebP ফরম্যাটে আপলোড হয়েছে।`);
    }

    setUploading(false);
  };

  const handleSetCover = (imageId: string) => {
    setErrorMessage(null);
    startTransition(async () => {
      const res = await setProjectCoverImageAction(projectId, imageId);
      if (res.error) {
        setErrorMessage(res.error);
        return;
      }
      setImages((prev) =>
        prev.map((img) => ({ ...img, is_cover: img.id === imageId }))
      );
      setStatusMessage(res.success ?? null);
    });
  };

  const handleMove = (index: number, direction: -1 | 1) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= images.length) return;

    const next = [...images];
    const [moved] = next.splice(index, 1);
    next.splice(targetIndex, 0, moved);
    setImages(next);

    startTransition(async () => {
      const res = await reorderProjectImagesAction(
        projectId,
        next.map((i) => i.id)
      );
      if (res.error) setErrorMessage(res.error);
      else setStatusMessage(res.success ?? null);
    });
  };

  const handleAltSave = (imageId: string, altText: string) => {
    startTransition(async () => {
      const res = await updateProjectImageAltAction(projectId, imageId, altText);
      if (res.error) setErrorMessage(res.error);
      else setStatusMessage(res.success ?? null);
    });
  };

  const handleDelete = (image: ProjectImageRow) => {
    const confirmed = window.confirm(
      "আপনি কি নিশ্চিতভাবে এই ছবিটি গ্যালারি থেকে মুছে ফেলতে চান?"
    );
    if (!confirmed) return;

    setErrorMessage(null);
    startTransition(async () => {
      const res = await deleteProjectImageAction(projectId, image.id);
      if (res.error) {
        setErrorMessage(res.error);
        return;
      }
      setImages((prev) => {
        const remaining = prev.filter((i) => i.id !== image.id);
        if (image.is_cover && remaining.length > 0) {
          remaining[0] = { ...remaining[0], is_cover: true };
        }
        return remaining;
      });
      setStatusMessage(res.success ?? null);
    });
  };

  return (
    <Card className="border-dust-grey bg-white p-6 sm:p-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-graphite">
            প্রজেক্ট গ্যালারি ও কভার ছবি ({images.length})
          </h2>
          <p className="mt-1 text-xs text-ink-muted">
            ছবিগুলো স্বয়ংক্রিয়ভাবে WebP (সর্বোচ্চ ২০০০ পিক্সেল) ও থাম্বনেইলে
            রূপান্তরিত হয়ে আপলোড হবে।
          </p>
        </div>

        <label className="inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-[var(--radius-sm)] bg-yale-blue px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-stormy-teal">
          {uploading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              আপলোড হচ্ছে...
            </>
          ) : (
            <>
              <ImagePlus className="h-4 w-4" aria-hidden="true" />
              একাধিক ছবি আপলোড করুন
            </>
          )}
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            disabled={uploading}
            onChange={handleFilesSelected}
            className="sr-only"
          />
        </label>
      </div>

      {errorMessage ? (
        <p
          role="alert"
          className="mt-4 rounded-[var(--radius-sm)] border border-danger/30 bg-danger/10 px-4 py-2.5 text-sm text-danger"
        >
          {errorMessage}
        </p>
      ) : null}

      {statusMessage ? (
        <p className="mt-4 rounded-[var(--radius-sm)] border border-stormy-teal/30 bg-accent-soft px-4 py-2.5 text-sm text-yale-blue">
          {statusMessage}
        </p>
      ) : null}

      {images.length === 0 ? (
        <div className="mt-6 rounded-[var(--radius-md)] border border-dashed border-dust-grey bg-surface-muted p-10 text-center text-sm text-ink-muted">
          এখনো কোনো ছবি আপলোড করা হয়নি।
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {images.map((img, idx) => (
            <div
              key={img.id}
              className="flex flex-col overflow-hidden rounded-[var(--radius-md)] border border-dust-grey bg-surface"
            >
              <div className="relative aspect-[16/10] bg-surface-muted">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={img.thumb_url || img.image_url}
                  alt={img.alt_text || "প্রজেক্ট ছবি"}
                  className="h-full w-full object-cover"
                />
                {img.is_cover ? (
                  <Badge
                    variant="warning"
                    className="absolute top-2.5 left-2.5 bg-yale-blue text-white border-yale-blue"
                  >
                    <Star className="mr-1 h-3 w-3 fill-current" aria-hidden="true" />
                    কভার ছবি
                  </Badge>
                ) : null}
              </div>

              <div className="flex flex-1 flex-col gap-3 p-4">
                <Input
                  defaultValue={img.alt_text}
                  placeholder="ছবির বিবরণ (Alt Text)"
                  onBlur={(e) => {
                    if (e.target.value !== img.alt_text) {
                      handleAltSave(img.id, e.target.value);
                    }
                  }}
                />

                <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-1">
                  <div className="flex items-center gap-1">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={idx === 0 || isPending}
                      onClick={() => handleMove(idx, -1)}
                      aria-label="উপরে নিন"
                    >
                      <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={idx === images.length - 1 || isPending}
                      onClick={() => handleMove(idx, 1)}
                      aria-label="নিচে নিন"
                    >
                      <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                    </Button>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {!img.is_cover ? (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={isPending}
                        onClick={() => handleSetCover(img.id)}
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                        কভার করুন
                      </Button>
                    ) : null}
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      disabled={isPending}
                      onClick={() => handleDelete(img)}
                      aria-label="ছবি মুছুন"
                      className="text-danger hover:bg-danger/10 hover:text-danger"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}
