import type { Metadata } from "next";
import Link from "next/link";
import { Compass } from "lucide-react";
import { Card } from "@/components/ui/card";
import { AdminLoginForm } from "@/components/admin/login-form";

export const metadata: Metadata = {
  title: "অ্যাডমিন লগইন",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const params = await searchParams;
  let initialError: string | undefined;

  if (params.error === "unauthorized") {
    initialError = "এই অ্যাকাউন্টটির অ্যাডমিন প্রবেশাধিকার নেই।";
  } else if (params.error === "config") {
    initialError = "Supabase পরিবেশ ভেরিয়েবল সেট করা হয়নি (.env.local যাচাই করুন)।";
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-graphite px-4 py-12">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center text-white">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-[var(--radius-md)] border border-white/25 bg-white/10 text-white">
            <Compass className="h-6 w-6" aria-hidden="true" />
          </div>
          <h1 className="mt-4 text-2xl font-bold text-white">অ্যাডমিন লগইন</h1>
          <p className="mt-1.5 text-sm text-white/80">
            শুধুমাত্র অনুমোদিত অ্যাডমিনদের জন্য সংরক্ষিত
          </p>
        </div>

        <Card className="border-dust-grey bg-white p-6 shadow-[var(--shadow-card)] sm:p-8">
          <AdminLoginForm initialError={initialError} />
        </Card>

        <p className="mt-6 text-center text-xs text-white/75">
          <Link href="/" className="underline underline-offset-4 hover:text-white">
            ← মূল ওয়েবসাইটে ফিরে যান
          </Link>
        </p>
      </div>
    </div>
  );
}
