import Link from "next/link";
import { Compass } from "lucide-react";
import { Container } from "@/components/ui/container";
import { buttonClasses } from "@/components/ui/button";

export default function NotFoundPage() {
  return (
    <main className="flex min-h-screen items-center bg-canvas py-16 text-ink">
      <Container>
        <div className="mx-auto max-w-lg rounded-[var(--radius-md)] border border-dust-grey bg-white p-8 text-center shadow-[var(--shadow-card)] sm:p-10">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-surface-muted text-stormy-teal">
            <Compass className="h-6 w-6" aria-hidden="true" />
          </span>
          <p className="mt-4 text-sm font-semibold text-stormy-teal">৪০৪</p>
          <h1 className="mt-2 text-2xl font-bold text-graphite sm:text-3xl">
            পৃষ্ঠাটি পাওয়া যায়নি
          </h1>
          <p className="mt-3 text-sm text-ink-muted">
            দুঃখিত, আপনি যে পৃষ্ঠাটি খুঁজছেন সেটি সরানো হয়েছে অথবা ঠিকানাটি সঠিক নয়।
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link href="/" className={buttonClasses({ variant: "primary", size: "md" })}>
              হোমপেজে ফিরে যান
            </Link>
            <Link
              href="/projects"
              className={buttonClasses({ variant: "outline", size: "md" })}
            >
              প্রজেক্ট দেখুন
            </Link>
          </div>
        </div>
      </Container>
    </main>
  );
}
