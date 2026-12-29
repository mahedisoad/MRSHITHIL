import { requireAdmin } from "@/lib/auth";
import { getAdminT } from "@/lib/i18n/admin-server";
import { getAdminProfessionalTitles } from "@/lib/queries/admin-titles";
import { TitlesManager } from "@/components/admin/titles-manager";
import { Card } from "@/components/ui/card";

export const dynamic = "force-dynamic";

export default async function AdminTitlesPage() {
  await requireAdmin();
  const { t } = await getAdminT();

  let titles = null;
  let loadFailed = false;
  try {
    titles = await getAdminProfessionalTitles();
  } catch {
    loadFailed = true;
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-graphite sm:text-2xl">
          {t.titles.heading(titles ? titles.length : 0)}
        </h2>
        <p className="mt-1 text-sm text-ink-muted">{t.titles.subtitle}</p>
      </div>

      {loadFailed || !titles ? (
        <Card className="border-danger/40 bg-danger/5 p-5 text-sm text-danger">
          {t.titles.messages.updateError}
        </Card>
      ) : (
        <TitlesManager initialTitles={titles} />
      )}
    </div>
  );
}
