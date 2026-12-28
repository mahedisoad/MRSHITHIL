"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, X, Compass } from "lucide-react";
import { Container } from "@/components/ui/container";
import { buttonClasses } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const DEFAULT_NAV_LABELS: Record<string, string> = {
  home: "হোম",
  projects: "প্রজেক্ট",
  services: "সেবা",
  pricing: "মূল্য তালিকা",
  about: "আমার সম্পর্কে",
  contact: "যোগাযোগ",
};

export interface PublicHeaderProps {
  siteName?: string;
  logoUrl?: string | null;
  navLabels?: Record<string, string>;
}

export function PublicHeader({
  siteName = "আর্কিটেকচার পোর্টফোলিও",
  logoUrl = null,
  navLabels = {},
}: PublicHeaderProps) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  const navItems = [
    { href: "/", label: navLabels.home || DEFAULT_NAV_LABELS.home },
    { href: "/projects", label: navLabels.projects || DEFAULT_NAV_LABELS.projects },
    { href: "/services", label: navLabels.services || DEFAULT_NAV_LABELS.services },
    { href: "/pricing", label: navLabels.pricing || DEFAULT_NAV_LABELS.pricing },
    { href: "/about", label: navLabels.about || DEFAULT_NAV_LABELS.about },
    { href: "/contact", label: navLabels.contact || DEFAULT_NAV_LABELS.contact },
  ];

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  return (
    <header className="sticky top-0 z-40 border-b border-dust-grey bg-white/95 backdrop-blur-md">
      <Container>
        <div className="flex h-16 items-center justify-between gap-4 sm:h-18">
          <Link
            href="/"
            className="flex min-w-0 items-center gap-2.5 text-ink transition-opacity hover:opacity-80"
          >
            {logoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={logoUrl}
                alt={siteName}
                className="h-9 w-9 shrink-0 rounded-[var(--radius-sm)] object-contain"
              />
            ) : (
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--radius-sm)] border border-border-strong bg-surface text-accent">
                <Compass className="h-5 w-5" aria-hidden="true" />
              </span>
            )}
            <span className="truncate text-base font-semibold sm:text-lg">
              {siteName}
            </span>
          </Link>

          <nav
            aria-label="মূল নেভিগেশন"
            className="hidden items-center gap-1 lg:flex"
          >
            {navItems.map((item) => {
              const isActive =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "rounded-[var(--radius-sm)] px-3 py-2 text-sm font-medium transition-colors duration-150",
                    isActive
                      ? "bg-yale-blue text-white"
                      : "text-graphite hover:bg-surface-muted hover:text-stormy-teal"
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            <Link
              href="/contact"
              className={buttonClasses({
                variant: "primary",
                size: "sm",
                className: "hidden lg:inline-flex",
              })}
            >
              কথা বলুন
            </Link>

            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-expanded={menuOpen}
              aria-controls="mobile-navigation"
              aria-label={menuOpen ? "মেনু বন্ধ করুন" : "মেনু খুলুন"}
              className="inline-flex h-10 w-10 items-center justify-center rounded-[var(--radius-sm)] border border-border bg-surface text-ink transition-colors hover:bg-surface-muted lg:hidden"
            >
              {menuOpen ? (
                <X className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Menu className="h-5 w-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </Container>

      {menuOpen ? (
        <div
          id="mobile-navigation"
          className="border-t border-border bg-surface lg:hidden"
        >
          <Container className="py-4">
            <nav aria-label="মোবাইল নেভিগেশন" className="flex flex-col gap-1">
              {navItems.map((item) => {
                const isActive =
                  item.href === "/"
                    ? pathname === "/"
                    : pathname.startsWith(item.href);

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "rounded-[var(--radius-sm)] px-3.5 py-2.5 text-base font-medium transition-colors",
                      isActive
                        ? "bg-yale-blue text-white"
                        : "text-graphite hover:bg-surface-muted hover:text-stormy-teal"
                    )}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>
            <div className="mt-4 border-t border-border pt-4">
              <Link
                href="/contact"
                className={buttonClasses({
                  variant: "primary",
                  size: "md",
                  className: "w-full",
                })}
              >
                যোগাযোগ করুন
              </Link>
            </div>
          </Container>
        </div>
      ) : null}
    </header>
  );
}
