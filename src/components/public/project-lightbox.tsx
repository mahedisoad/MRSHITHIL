"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Expand, X } from "lucide-react";
import type { ProjectImageRow } from "@/types/database";

export function ProjectLightbox({
  images,
  projectTitle,
}: {
  images: ProjectImageRow[];
  projectTitle: string;
}) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const triggerRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const lastTriggerIndexRef = useRef<number | null>(null);

  const openAt = (idx: number) => {
    lastTriggerIndexRef.current = idx;
    setActiveIndex(idx);
  };

  const close = useCallback(() => {
    setActiveIndex(null);
    const triggerIdx = lastTriggerIndexRef.current;
    if (triggerIdx !== null) {
      requestAnimationFrame(() => {
        triggerRefs.current[triggerIdx]?.focus();
      });
    }
  }, []);

  const prev = useCallback(() => {
    setActiveIndex((current) =>
      current === null ? null : (current - 1 + images.length) % images.length
    );
  }, [images.length]);

  const next = useCallback(() => {
    setActiveIndex((current) =>
      current === null ? null : (current + 1) % images.length
    );
  }, [images.length]);

  useEffect(() => {
    if (activeIndex === null) return;
    closeBtnRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        close();
      } else if (event.key === "ArrowLeft") {
        prev();
      } else if (event.key === "ArrowRight") {
        next();
      } else if (event.key === "Tab" && dialogRef.current) {
        const focusable = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(
            'button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])'
          )
        );
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeIndex, close, prev, next]);

  if (images.length === 0) return null;

  const activeImage = activeIndex !== null ? images[activeIndex] : null;

  return (
    <>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {images.map((img, idx) => (
          <button
            key={img.id}
            ref={(el) => {
              triggerRefs.current[idx] = el;
            }}
            type="button"
            onClick={() => openAt(idx)}
            className="group relative aspect-[16/10] w-full cursor-pointer overflow-hidden rounded-[var(--radius-md)] border border-dust-grey bg-surface-muted text-left focus-visible:outline-2 focus-visible:outline-yale-blue"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={img.thumb_url || img.image_url}
              alt={img.alt_text || `${projectTitle} - ${idx + 1}`}
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-105"
            />
            <span className="absolute right-2.5 bottom-2.5 inline-flex h-8 w-8 items-center justify-center rounded-full bg-graphite/80 text-white opacity-0 transition-opacity duration-200 group-hover:opacity-100">
              <Expand className="h-4 w-4" aria-hidden="true" />
            </span>
          </button>
        ))}
      </div>

      {activeImage && activeIndex !== null ? (
        <div
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-label={projectTitle}
          className="fixed inset-0 z-50 flex items-center justify-center bg-graphite/92 p-4 backdrop-blur-sm"
          onClick={close}
        >
          <button
            ref={closeBtnRef}
            type="button"
            onClick={close}
            aria-label="বন্ধ করুন"
            className="absolute top-4 right-4 inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-white/15 text-white transition-colors hover:bg-white/25"
          >
            <X className="h-6 w-6" aria-hidden="true" />
          </button>

          {images.length > 1 ? (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  prev();
                }}
                aria-label="আগের ছবি"
                className="absolute left-3 top-1/2 inline-flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white/15 text-white transition-colors hover:bg-white/25 sm:left-6"
              >
                <ChevronLeft className="h-6 w-6" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  next();
                }}
                aria-label="পরের ছবি"
                className="absolute right-3 top-1/2 inline-flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white/15 text-white transition-colors hover:bg-white/25 sm:right-6"
              >
                <ChevronRight className="h-6 w-6" aria-hidden="true" />
              </button>
            </>
          ) : null}

          <div
            className="flex max-h-[88vh] max-w-5xl flex-col items-center"
            onClick={(e) => e.stopPropagation()}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={activeImage.image_url}
              alt={activeImage.alt_text || projectTitle}
              className="max-h-[78vh] w-auto max-w-full rounded-[var(--radius-md)] object-contain"
            />
            <div className="mt-3 flex items-center gap-4 text-xs text-white/85 sm:text-sm">
              <span>
                {activeIndex + 1} / {images.length}
              </span>
              {activeImage.alt_text ? (
                <span>• {activeImage.alt_text}</span>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
