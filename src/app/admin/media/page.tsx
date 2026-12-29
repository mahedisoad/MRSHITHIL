import { requireAdmin } from "@/lib/auth";
import { getAdminT } from "@/lib/i18n/admin-server";
import { getAdminMediaFiles } from "@/lib/queries/admin-media";
import { MediaLibrary } from "@/components/admin/media-library";
import { Card } from "@/components/ui/card";

export const dynamic = "force-dynamic";

export default async function AdminMediaPage() {
  await requireAdmin();
  const { t } = await getAdminT();

  let files = null;
  let loadFailed = false;
  try {
    files = await getAdminMediaFiles();
  } catch {
    loadFailed = true;
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-graphite sm:text-2xl">
          {t.media.heading(files ? files.length : 0)}
        </h2>
        <p className="mt-1 text-sm text-ink-muted">{t.media.subtitle}</p>
      </div>

      {loadFailed || !files ? (
        <Card className="border-danger/40 bg-danger/5 p-5 text-sm text-danger">
          {t.media.messages.deleteError}
        </Card>
      ) : (
        <MediaLibrary files={files} />
      )}
    </div>
  );
}
