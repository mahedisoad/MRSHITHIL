import Link from "next/link";
import { Compass, Mail, MapPin, Phone } from "lucide-react";
import { Container } from "@/components/ui/container";
import { safeExternalUrl } from "@/lib/format";
import type { SiteSettingsRow } from "@/types/database";

const DEFAULT_NAV_LABELS: Record<string, string> = {
  home: "হোম",
  projects: "প্রজেক্ট",
  services: "সেবা",
  pricing: "মূল্য তালিকা",
  about: "আমার সম্পর্কে",
  contact: "যোগাযোগ",
};

export interface PublicFooterProps {
  settings: SiteSettingsRow;
}

export function PublicFooter({ settings }: PublicFooterProps) {
  const year = new Date().getFullYear();
  const labels = settings.nav_labels ?? {};

  const footerLinks = [
    { href: "/", label: labels.home || DEFAULT_NAV_LABELS.home },
    { href: "/projects", label: labels.projects || DEFAULT_NAV_LABELS.projects },
    { href: "/services", label: labels.services || DEFAULT_NAV_LABELS.services },
    { href: "/pricing", label: labels.pricing || DEFAULT_NAV_LABELS.pricing },
    { href: "/about", label: labels.about || DEFAULT_NAV_LABELS.about },
    { href: "/contact", label: labels.contact || DEFAULT_NAV_LABELS.contact },
  ];

  const externalLinks = [
    { label: "Behance", url: safeExternalUrl(settings.behance_url) },
    { label: "Fiverr", url: safeExternalUrl(settings.fiverr_url) },
    ...settings.social_links.map((item) => ({
      label: item.label,
      url: safeExternalUrl(item.url),
    })),
  ].filter((item): item is { label: string; url: string } => Boolean(item.url));

  const copyrightText =
    settings.copyright_text?.trim() ||
    `© ${year} ${settings.site_name}। সর্বস্বত্ব সংরক্ষিত।`;

  return (
    <footer className="border-t border-graphite bg-graphite text-white">
      <Container className="py-12 sm:py-16">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-3">
          <div className="space-y-4">
            <Link href="/" className="inline-flex items-center gap-2.5 text-white">
              {settings.logo_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={settings.logo_url}
                  alt={settings.site_name}
                  className="h-9 w-9 shrink-0 rounded-[var(--radius-sm)] object-contain"
                />
              ) : (
                <span className="flex h-9 w-9 items-center justify-center rounded-[var(--radius-sm)] border border-white/25 bg-white/10 text-white">
                  <Compass className="h-5 w-5" aria-hidden="true" />
                </span>
              )}
              <span className="text-lg font-semibold">{settings.site_name}</span>
            </Link>
            <p className="max-w-sm text-sm text-white/80">
              {settings.footer_text?.trim() ||
                "আর্কিটেকচারাল ডিজাইন ও ৩ডি ভিজ্যুয়ালাইজেশন সেবা। আধুনিক, কার্যকর ও নান্দনিক গৃহনকশা সমাধান।"}
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white">দ্রুত লিংক</h3>
            <ul className="mt-4 grid grid-cols-2 gap-x-6 gap-y-2.5 text-sm text-white/80">
              {footerLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="transition-colors hover:text-white"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white">যোগাযোগ ও সোশ্যাল</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-white/80">
              {settings.email ? (
                <li className="flex items-center gap-2">
                  <Mail className="h-4 w-4 shrink-0 text-white/70" aria-hidden="true" />
                  <a
                    href={`mailto:${settings.email}`}
                    className="transition-colors hover:text-white"
                  >
                    {settings.email}
                  </a>
                </li>
              ) : null}
              {settings.phone ? (
                <li className="flex items-center gap-2">
                  <Phone className="h-4 w-4 shrink-0 text-white/70" aria-hidden="true" />
                  <a
                    href={`tel:${settings.phone}`}
                    className="transition-colors hover:text-white"
                  >
                    {settings.phone}
                  </a>
                </li>
              ) : null}
              {settings.location ? (
                <li className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 shrink-0 text-white/70" aria-hidden="true" />
                  <span>{settings.location}</span>
                </li>
              ) : null}
            </ul>

            {externalLinks.length > 0 ? (
              <div className="mt-4 flex flex-wrap gap-3">
                {externalLinks.map((link) => (
                  <a
                    key={`${link.label}-${link.url}`}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-medium text-white underline decoration-stormy-teal underline-offset-4 transition-colors hover:text-dust-grey"
                  >
                    {link.label}
                  </a>
                ))}
              </div>
            ) : (
              <div className="mt-4">
                <Link
                  href="/contact"
                  className="text-sm font-medium text-white underline decoration-stormy-teal underline-offset-4 transition-colors hover:text-dust-grey"
                >
                  যোগাযোগ পেজে যান →
                </Link>
              </div>
            )}
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-white/15 pt-6 text-xs text-white/75 sm:flex-row sm:items-center">
          <p>{copyrightText}</p>
          {settings.location ? <p>{settings.location}</p> : null}
        </div>
      </Container>
    </footer>
  );
}
