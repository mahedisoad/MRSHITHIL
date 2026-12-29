import { requireAdmin } from "@/lib/auth";
import { getAdminT } from "@/lib/i18n/admin-server";
import { getAdminSiteSettings } from "@/lib/queries/admin-settings";
import { SettingsForm } from "@/components/admin/settings-form";
import { Card } from "@/components/ui/card";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  await requireAdmin();
  const { t } = await getAdminT();

  let settings = null;
  let loadFailed = false;
  try {
    settings = await getAdminSiteSettings();
  } catch {
    loadFailed = true;
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-graphite sm:text-2xl">
          {t.settings.heading}
        </h2>
        <p className="mt-1 text-sm text-ink-muted">{t.settings.subtitle}</p>
      </div>

      {loadFailed || !settings ? (
        <Card className="border-danger/40 bg-danger/5 p-5 text-sm text-danger">
          {t.settings.messages.saveError}
        </Card>
      ) : (
        <SettingsForm settings={settings} />
      )}
    </div>
  );
}
