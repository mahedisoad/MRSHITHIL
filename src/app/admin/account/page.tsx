import { requireAdmin } from "@/lib/auth";
import { getAdminT } from "@/lib/i18n/admin-server";
import { AccountForm } from "@/components/admin/account-form";

export const dynamic = "force-dynamic";

export default async function AdminAccountPage() {
  const [{ email }, { t }] = await Promise.all([requireAdmin(), getAdminT()]);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-graphite sm:text-2xl">
          {t.account.heading}
        </h2>
        <p className="mt-1 text-sm text-ink-muted">{t.account.subtitle}</p>
      </div>

      <AccountForm email={email ?? null} />
    </div>
  );
}
