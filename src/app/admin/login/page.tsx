import type { Metadata } from "next";
import Link from "next/link";
import { Compass } from "lucide-react";
import { Card } from "@/components/ui/card";
import { AdminLoginForm } from "@/components/admin/login-form";
import { AdminLanguageSwitch } from "@/components/admin/language-switch";
import { getAdminT } from "@/lib/i18n/admin-server";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getAdminT();
  return {
    title: t.login.pageTitle,
    robots: {
      index: false,
      follow: false,
    },
  };
}

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const [params, { locale, t }] = await Promise.all([
    searchParams,
    getAdminT(),
  ]);

  let initialError: string | undefined;

  if (params.error === "unauthorized") {
    initialError = t.login.errors.unauthorized;
  } else if (params.error === "config") {
    initialError = t.login.errors.missingEnv;
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-graphite px-4 py-12">
      <div className="w-full max-w-md">
        <div className="mb-6 flex justify-end">
          <AdminLanguageSwitch locale={locale} variant="dark" />
        </div>

        <div className="mb-8 text-center text-white">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-[var(--radius-md)] border border-white/25 bg-white/10 text-white">
            <Compass className="h-6 w-6" aria-hidden="true" />
          </div>
          <h1 className="mt-4 text-2xl font-bold text-white">
            {t.login.pageTitle}
          </h1>
          <p className="mt-1.5 text-sm text-white/80">{t.login.subtitle}</p>
        </div>

        <Card className="border-dust-grey bg-white p-6 shadow-[var(--shadow-card)] sm:p-8">
          <AdminLoginForm initialError={initialError} />
        </Card>

        <p className="mt-6 text-center text-xs text-white/75">
          <Link href="/" className="underline underline-offset-4 hover:text-white">
            {t.login.backHome}
          </Link>
        </p>
      </div>
    </div>
  );
}
