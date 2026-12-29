import { requireAdmin } from "@/lib/auth";
import { getAdminT } from "@/lib/i18n/admin-server";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const [{ email }, { t }] = await Promise.all([requireAdmin(), getAdminT()]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold text-ink sm:text-2xl">
            {t.dashboard.heading}
          </h2>
          <p className="mt-1 text-sm text-ink-muted">
            {t.dashboard.loggedInAs} {email ?? "Admin"} •{" "}
            {t.dashboard.statsComingSoon}
          </p>
        </div>
        <Badge variant="success">{t.dashboard.verifiedBadge}</Badge>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {t.dashboard.kpis.map((label) => (
          <Card key={label} className="p-5">
            <p className="text-xs font-medium text-ink-muted">{label}</p>
            <p className="mt-2 text-2xl font-semibold text-ink">—</p>
          </Card>
        ))}
      </div>

      <Card className="border-dashed p-6 sm:p-8">
        <h3 className="text-base font-semibold text-ink">
          {t.dashboard.nextStepTitle}
        </h3>
        <p className="mt-2 max-w-2xl text-sm text-ink-muted">
          {t.dashboard.nextStepDesc}
        </p>
      </Card>
    </div>
  );
}
