import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { getAdminT } from "@/lib/i18n/admin-server";
import {
  getAdminDashboardStats,
  type AdminDashboardStats,
} from "@/lib/queries/admin-dashboard";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { buttonClasses } from "@/components/ui/button";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const [{ email }, { locale, t }] = await Promise.all([
    requireAdmin(),
    getAdminT(),
  ]);

  let stats: AdminDashboardStats | null = null;
  let loadFailed = false;
  try {
    stats = await getAdminDashboardStats();
  } catch {
    loadFailed = true;
  }

  const fmt = (n: number) =>
    new Intl.NumberFormat(locale === "bn" ? "bn-BD" : "en-US").format(n);
  const fmtRating = (n: number) =>
    new Intl.NumberFormat(locale === "bn" ? "bn-BD" : "en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(n);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold text-ink sm:text-2xl">
            {t.dashboard.heading}
          </h2>
          <p className="mt-1 text-sm text-ink-muted">
            {t.dashboard.loggedInAs} {email ?? "Admin"} •{" "}
            {t.dashboard.statsSubtitle}
          </p>
        </div>
        <Badge variant="success">{t.dashboard.verifiedBadge}</Badge>
      </div>

      {loadFailed || !stats ? (
        <Card className="border-danger/40 bg-danger/5 p-5 text-sm text-danger">
          {t.dashboard.loadError}
        </Card>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Card className="p-5">
              <p className="text-xs font-medium text-ink-muted">
                {t.dashboard.totalProjects}
              </p>
              <p className="mt-2 text-2xl font-semibold text-ink">
                {fmt(stats.totalProjects)}
              </p>
              <p className="mt-1 text-xs text-ink-muted">
                {t.dashboard.publishedProjects}: {fmt(stats.publishedProjects)}{" "}
                • {t.dashboard.draftProjects}: {fmt(stats.draftProjects)}
              </p>
            </Card>

            <Card className="p-5">
              <p className="text-xs font-medium text-ink-muted">
                {t.dashboard.totalComments}
              </p>
              <p className="mt-2 text-2xl font-semibold text-ink">
                {fmt(stats.totalComments)}
              </p>
              <p className="mt-1 text-xs text-ink-muted">
                {t.dashboard.pendingComments}:{" "}
                <span className="font-semibold text-yale-blue">
                  {fmt(stats.pendingComments)}
                </span>
              </p>
            </Card>

            <Card className="p-5">
              <p className="text-xs font-medium text-ink-muted">
                {t.dashboard.servicesLabel}
              </p>
              <p className="mt-2 text-2xl font-semibold text-ink">
                {fmt(stats.activeServices)} / {fmt(stats.totalServices)}
              </p>
              <p className="mt-1 text-xs text-ink-muted">
                {t.dashboard.packagesLabel}: {fmt(stats.activePackages)} /{" "}
                {fmt(stats.totalPackages)}
              </p>
            </Card>

            <Card className="p-5">
              <p className="text-xs font-medium text-ink-muted">
                {t.dashboard.unreadMessages}
              </p>
              <p className="mt-2 text-2xl font-semibold text-ink">
                {fmt(stats.unreadMessages)}
              </p>
            </Card>
          </div>

          <Card className="border-dust-grey bg-surface-muted/40 p-5 sm:p-6">
            <h3 className="text-base font-semibold text-ink">
              {t.dashboard.realVsInitialTitle}
            </h3>
            <p className="mt-1 text-xs text-ink-muted sm:text-sm">
              {t.dashboard.realVsInitialDesc}
            </p>

            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <Card className="p-4">
                <p className="text-xs font-medium text-ink-muted">
                  {t.dashboard.totalViews}
                </p>
                <p className="mt-1.5 text-2xl font-semibold text-ink">
                  {fmt(stats.totalViewsDisplayed)}
                </p>
              </Card>
              <Card className="border-stormy-teal/50 p-4">
                <p className="text-xs font-medium text-stormy-teal">
                  {t.dashboard.realViews}
                </p>
                <p className="mt-1.5 text-2xl font-semibold text-ink">
                  {fmt(stats.realViewsTotal)}
                </p>
              </Card>
              <Card className="p-4">
                <p className="text-xs font-medium text-ink-muted">
                  {t.dashboard.initialViews}
                </p>
                <p className="mt-1.5 text-2xl font-semibold text-ink">
                  {fmt(stats.initialViewsTotal)}
                </p>
              </Card>

              <Card className="p-4">
                <p className="text-xs font-medium text-ink-muted">
                  {t.dashboard.approvedRatings}
                </p>
                <p className="mt-1.5 text-2xl font-semibold text-ink">
                  {fmt(stats.approvedRatingsCount)}
                </p>
              </Card>
              <Card className="border-stormy-teal/50 p-4">
                <p className="text-xs font-medium text-stormy-teal">
                  {t.dashboard.realAvgRating}
                </p>
                <p className="mt-1.5 text-2xl font-semibold text-ink">
                  {stats.realAvgRating !== null
                    ? fmtRating(stats.realAvgRating)
                    : t.dashboard.noRealRatingsYet}
                </p>
              </Card>
              <Card className="p-4">
                <p className="text-xs font-medium text-ink-muted">
                  {t.dashboard.initialAvgRating}
                </p>
                <p className="mt-1.5 text-2xl font-semibold text-ink">
                  {fmtRating(stats.initialBaselineRating)}
                </p>
              </Card>
            </div>
          </Card>

          <Card className="p-5 sm:p-6">
            <h3 className="text-base font-semibold text-ink">
              {t.dashboard.quickActionsTitle}
            </h3>
            <div className="mt-3 flex flex-wrap gap-2.5">
              <Link
                href="/admin/comments?status=pending"
                className={buttonClasses({ variant: "primary", size: "sm" })}
              >
                {t.dashboard.reviewPendingBtn} ({fmt(stats.pendingComments)})
              </Link>
              <Link
                href="/admin/messages?status=unread"
                className={buttonClasses({ variant: "outline", size: "sm" })}
              >
                {t.dashboard.viewMessagesBtn} ({fmt(stats.unreadMessages)})
              </Link>
              <Link
                href="/admin/settings"
                className={buttonClasses({ variant: "outline", size: "sm" })}
              >
                {t.dashboard.openSettingsBtn}
              </Link>
            </div>
          </Card>
        </>
      )}
    </div>
  );
}
