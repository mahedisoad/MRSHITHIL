"use client";

import Link from "next/link";
import { AlertTriangle, RefreshCw } from "lucide-react";
import { Container } from "@/components/ui/container";
import { Button, buttonClasses } from "@/components/ui/button";

export default function GlobalErrorPage({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="flex min-h-screen items-center bg-canvas py-16 text-ink">
      <Container>
        <div className="mx-auto max-w-lg rounded-[var(--radius-md)] border border-dust-grey bg-white p-8 text-center shadow-[var(--shadow-card)] sm:p-10">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-danger/10 text-danger">
            <AlertTriangle className="h-6 w-6" aria-hidden="true" />
          </span>
          <h1 className="mt-4 text-2xl font-bold text-graphite sm:text-3xl">
            কিছু একটি সমস্যা হয়েছে
          </h1>
          <p className="mt-3 text-sm text-ink-muted">
            দুঃখিত, পৃষ্ঠাটি লোড করতে সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন অথবা হোমপেজে ফিরে যান।
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Button type="button" variant="primary" size="md" onClick={() => reset()}>
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              আবার চেষ্টা করুন
            </Button>
            <Link
              href="/"
              className={buttonClasses({ variant: "outline", size: "md" })}
            >
              হোমপেজে ফিরে যান
            </Link>
          </div>
        </div>
      </Container>
    </main>
  );
}
