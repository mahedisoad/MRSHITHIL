"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  LayoutDashboard,
  FolderKanban,
  Tags,
  Wrench,
  CreditCard,
  MessageSquare,
  Quote,
  Mail,
  Briefcase,
  Image as ImageIcon,
  Settings,
  UserCog,
  Menu,
  X,
  ExternalLink,
  Compass,
  LogOut,
} from "lucide-react";
import { signOutAction } from "@/app/admin/actions";
import { AdminI18nProvider } from "@/components/admin/admin-i18n-provider";
import { AdminLanguageSwitch } from "@/components/admin/language-switch";
import { ToastProvider } from "@/components/ui/toast";
import { getAdminDictionary, type AdminLocale } from "@/lib/i18n/admin";
import { cn } from "@/lib/utils";

interface AdminNavItem {
  href: string;
  labelKey:
    | "dashboard"
    | "projects"
    | "categories"
    | "services"
    | "pricing"
    | "comments"
    | "testimonials"
    | "messages"
    | "titles"
    | "media"
    | "settings"
    | "account";
  icon: React.ComponentType<{ className?: string }>;
  readyInPhase?: number;
}

const adminNavItems: AdminNavItem[] = [
  { href: "/admin", labelKey: "dashboard", icon: LayoutDashboard },
  { href: "/admin/projects", labelKey: "projects", icon: FolderKanban },
  { href: "/admin/categories", labelKey: "categories", icon: Tags },
  { href: "/admin/services", labelKey: "services", icon: Wrench, readyInPhase: 5 },
  { href: "/admin/pricing", labelKey: "pricing", icon: CreditCard, readyInPhase: 5 },
  { href: "/admin/comments", labelKey: "comments", icon: MessageSquare, readyInPhase: 6 },
  { href: "/admin/testimonials", labelKey: "testimonials", icon: Quote, readyInPhase: 7 },
  { href: "/admin/messages", labelKey: "messages", icon: Mail, readyInPhase: 7 },
  { href: "/admin/titles", labelKey: "titles", icon: Briefcase, readyInPhase: 8 },
  { href: "/admin/media", labelKey: "media", icon: ImageIcon, readyInPhase: 8 },
  { href: "/admin/settings", labelKey: "settings", icon: Settings, readyInPhase: 8 },
  { href: "/admin/account", labelKey: "account", icon: UserCog, readyInPhase: 8 },
];

export function AdminShell({
  locale,
  children,
}: {
  locale: AdminLocale;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const t = getAdminDictionary(locale);

  useEffect(() => {
    setDrawerOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!drawerOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setDrawerOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [drawerOpen]);

  if (pathname === "/admin/login") {
    return (
      <AdminI18nProvider locale={locale}>
        <ToastProvider>{children}</ToastProvider>
      </AdminI18nProvider>
    );
  }

  const currentItem = adminNavItems.find((item) =>
    item.href === "/admin"
      ? pathname === "/admin"
      : pathname.startsWith(item.href)
  );

  const sidebarContent = (
    <div className="flex h-full flex-col bg-graphite text-white">
      <div className="flex h-16 items-center justify-between border-b border-white/15 px-5">
        <Link href="/admin" className="flex items-center gap-2.5 text-white">
          <span className="flex h-8 w-8 items-center justify-center rounded-[var(--radius-sm)] border border-white/25 bg-white/10 text-white">
            <Compass className="h-4 w-4" aria-hidden="true" />
          </span>
          <span className="text-sm font-semibold">{t.common.brandTitle}</span>
        </Link>
        <button
          type="button"
          onClick={() => setDrawerOpen(false)}
          aria-label={t.common.closeSidebar}
          className="inline-flex h-8 w-8 items-center justify-center rounded-[var(--radius-sm)] text-white/80 hover:bg-white/10 hover:text-white lg:hidden"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <nav
        aria-label={t.common.brandTitle}
        className="flex-1 overflow-y-auto px-3 py-4"
      >
        <ul className="space-y-1">
          {adminNavItems.map((item) => {
            const Icon = item.icon;
            const label = t.nav[item.labelKey];
            const isActive =
              item.href === "/admin"
                ? pathname === "/admin"
                : pathname.startsWith(item.href);

            if (item.readyInPhase) {
              return (
                <li key={item.href}>
                  <span
                    className="flex cursor-not-allowed items-center justify-between gap-2 rounded-[var(--radius-sm)] px-3 py-2 text-sm text-white/55"
                    title={t.common.phaseTooltip(item.readyInPhase)}
                  >
                    <span className="flex min-w-0 items-center gap-2.5">
                      <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span className="truncate">{label}</span>
                    </span>
                    <span className="shrink-0 rounded bg-white/10 px-1.5 py-0.5 text-[10px] font-medium text-white/65">
                      {t.common.phaseBadge(item.readyInPhase)}
                    </span>
                  </span>
                </li>
              );
            }

            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={cn(
                    "flex items-center gap-2.5 rounded-[var(--radius-sm)] px-3 py-2 text-sm font-medium transition-colors",
                    isActive
                      ? "bg-yale-blue text-white"
                      : "text-white/85 hover:bg-stormy-teal/40 hover:text-white"
                  )}
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span className="truncate">{label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="space-y-2 border-t border-white/15 p-4">
        <Link
          href="/"
          className="flex items-center justify-center gap-2 rounded-[var(--radius-sm)] border border-white/25 bg-white/10 px-3 py-2 text-xs font-medium text-white transition-colors hover:border-stormy-teal hover:bg-stormy-teal"
        >
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          {t.common.viewPublicSite}
        </Link>
        <form action={signOutAction}>
          <button
            type="submit"
            className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-[var(--radius-sm)] border border-white/20 px-3 py-2 text-xs font-medium text-white/85 transition-colors hover:border-danger hover:bg-danger hover:text-white"
          >
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            {t.common.logout}
          </button>
        </form>
      </div>
    </div>
  );

  return (
    <AdminI18nProvider locale={locale}>
      <ToastProvider closeLabel={t.common.closeToast}>
        <div className="flex min-h-screen bg-canvas">
          {/* Desktop sidebar */}
          <aside className="hidden w-64 shrink-0 border-r border-graphite bg-graphite lg:block">
            <div className="sticky top-0 h-screen">{sidebarContent}</div>
          </aside>

          {/* Mobile drawer */}
          {drawerOpen ? (
            <div className="fixed inset-0 z-50 lg:hidden">
              <div
                className="fixed inset-0 bg-graphite/55 backdrop-blur-[1px]"
                onClick={() => setDrawerOpen(false)}
                aria-hidden="true"
              />
              <aside className="fixed inset-y-0 left-0 z-10 w-72 max-w-[85vw] border-r border-graphite bg-graphite shadow-xl">
                {sidebarContent}
              </aside>
            </div>
          ) : null}

          {/* Main content area */}
          <div className="flex min-w-0 flex-1 flex-col">
            <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-border bg-surface/95 px-4 backdrop-blur-md sm:px-6 lg:px-8">
              <div className="flex min-w-0 items-center gap-3">
                <button
                  type="button"
                  onClick={() => setDrawerOpen(true)}
                  aria-label={t.common.openMenu}
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--radius-sm)] border border-border bg-canvas text-ink hover:bg-surface-muted lg:hidden"
                >
                  <Menu className="h-5 w-5" aria-hidden="true" />
                </button>
                <h1 className="truncate text-base font-semibold text-ink sm:text-lg">
                  {currentItem
                    ? t.nav[currentItem.labelKey]
                    : t.common.dashboardTitle}
                </h1>
              </div>

              <div className="flex items-center gap-3">
                <AdminLanguageSwitch locale={locale} variant="light" />
                <Link
                  href="/"
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-[var(--radius-sm)] px-2.5 py-1.5 text-xs font-medium text-ink-muted transition-colors hover:bg-surface-muted hover:text-ink sm:text-sm"
                >
                  <span className="hidden sm:inline">{t.common.backToSite}</span>
                  <ExternalLink className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </header>

            <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
          </div>
        </div>
      </ToastProvider>
    </AdminI18nProvider>
  );
}
