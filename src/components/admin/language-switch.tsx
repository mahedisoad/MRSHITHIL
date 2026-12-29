"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { setAdminLocaleAction } from "@/app/admin/actions";
import type { AdminLocale } from "@/lib/i18n/admin";
import { cn } from "@/lib/utils";

export function AdminLanguageSwitch({
  locale,
  variant = "light",
}: {
  locale: AdminLocale;
  variant?: "light" | "dark";
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const handleSwitch = (nextLocale: AdminLocale) => {
    if (nextLocale === locale || isPending) return;
    startTransition(async () => {
      await setAdminLocaleAction(nextLocale);
      router.refresh();
    });
  };

  return (
    <div
      role="group"
      aria-label="Admin language"
      className={cn(
        "inline-flex items-center rounded-[var(--radius-sm)] border p-0.5 text-xs font-medium",
        variant === "dark"
          ? "border-white/25 bg-white/10"
          : "border-dust-grey bg-surface-muted"
      )}
    >
      <button
        type="button"
        disabled={isPending}
        onClick={() => handleSwitch("bn")}
        className={cn(
          "cursor-pointer rounded-[calc(var(--radius-sm)-2px)] px-2.5 py-1 transition-colors",
          locale === "bn"
            ? "bg-yale-blue text-white"
            : variant === "dark"
              ? "text-white/80 hover:text-white"
              : "text-graphite hover:text-yale-blue"
        )}
      >
        বাংলা
      </button>
      <button
        type="button"
        disabled={isPending}
        onClick={() => handleSwitch("en")}
        className={cn(
          "cursor-pointer rounded-[calc(var(--radius-sm)-2px)] px-2.5 py-1 transition-colors",
          locale === "en"
            ? "bg-yale-blue text-white"
            : variant === "dark"
              ? "text-white/80 hover:text-white"
              : "text-graphite hover:text-yale-blue"
        )}
      >
        English
      </button>
    </div>
  );
}
