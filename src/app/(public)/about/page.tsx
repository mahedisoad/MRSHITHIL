import type { Metadata } from "next";
import { Briefcase, MapPin, User } from "lucide-react";
import { Container } from "@/components/ui/container";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { SectionHeader } from "@/components/ui/section-header";
import {
  getSiteSettings,
  getVisibleProfessionalTitles,
} from "@/lib/queries/public";
import { safeExternalUrl } from "@/lib/format";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "আমার সম্পর্কে",
};

export default async function AboutPage() {
  const [settings, titles] = await Promise.all([
    getSiteSettings(),
    getVisibleProfessionalTitles(),
  ]);

  const externalLinks = [
    { label: "Behance", url: safeExternalUrl(settings.behance_url) },
    { label: "Fiverr", url: safeExternalUrl(settings.fiverr_url) },
    ...settings.social_links.map((item) => ({
      label: item.label,
      url: safeExternalUrl(item.url),
    })),
  ].filter((item): item is { label: string; url: string } => Boolean(item.url));

  return (
    <section className="py-14 sm:py-20">
      <Container>
        <SectionHeader
          eyebrow="পরিচিতি"
          title={settings.owner_name || "আমার সম্পর্কে"}
          description={
            settings.headline ||
            "পেশাগত অভিজ্ঞতা, দক্ষতা ও কাজের পদ্ধতি সম্পর্কে বিস্তারিত তথ্য।"
          }
        />

        <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            <Card className="border-dust-grey bg-white p-6 sm:p-8">
              <h3 className="text-lg font-semibold text-graphite">
                পেশাগত জীবনী
              </h3>
              <p className="mt-3 whitespace-pre-line text-sm text-ink-muted sm:text-base">
                {settings.about_bio?.trim() ||
                  "বিস্তারিত পরিচিতি শীঘ্রই এখানে যুক্ত করা হবে।"}
              </p>

              {titles.length > 0 ? (
                <div className="mt-6 border-t border-dust-grey/70 pt-5">
                  <p className="mb-3 flex items-center gap-2 text-sm font-medium text-yale-blue">
                    <Briefcase className="h-4 w-4 text-stormy-teal" aria-hidden="true" />
                    পেশাগত পদবি
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {titles.map((title) => (
                      <Badge key={title.id} variant="accent">
                        {title.title_bn}
                        {title.title_en ? ` (${title.title_en})` : ""}
                      </Badge>
                    ))}
                  </div>
                </div>
              ) : null}
            </Card>

            {settings.about_background?.trim() ? (
              <Card className="border-dust-grey bg-white p-6 sm:p-8">
                <h3 className="text-lg font-semibold text-graphite">
                  পেশাগত পটভূমি
                </h3>
                <p className="mt-3 whitespace-pre-line text-sm text-ink-muted sm:text-base">
                  {settings.about_background}
                </p>
              </Card>
            ) : null}

            {settings.about_approach?.trim() ? (
              <Card className="border-dust-grey bg-white p-6 sm:p-8">
                <h3 className="text-lg font-semibold text-graphite">
                  কর্মপদ্ধতি
                </h3>
                <p className="mt-3 whitespace-pre-line text-sm text-ink-muted sm:text-base">
                  {settings.about_approach}
                </p>
              </Card>
            ) : null}

            {settings.skills.length > 0 ? (
              <Card className="border-dust-grey bg-white p-6 sm:p-8">
                <h3 className="text-lg font-semibold text-graphite">
                  দক্ষতা ও বিশেষত্ব
                </h3>
                <div className="mt-4 flex flex-wrap gap-2">
                  {settings.skills.map((skill, idx) => (
                    <Badge key={`${skill}-${idx}`} variant="neutral">
                      {skill}
                    </Badge>
                  ))}
                </div>
              </Card>
            ) : null}
          </div>

          <div className="space-y-6">
            <Card className="overflow-hidden border-dust-grey bg-white p-5">
              {settings.profile_image_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={settings.profile_image_url}
                  alt={settings.owner_name}
                  className="aspect-square w-full rounded-[var(--radius-sm)] object-cover"
                />
              ) : (
                <div className="flex aspect-square flex-col items-center justify-center rounded-[var(--radius-sm)] border border-dashed border-dust-grey bg-surface-muted text-graphite">
                  <User className="h-10 w-10 text-stormy-teal" aria-hidden="true" />
                  <p className="mt-2 text-xs text-ink-muted">ছবি শীঘ্রই যুক্ত হবে</p>
                </div>
              )}

              <div className="mt-5 space-y-2.5 text-sm text-graphite">
                {settings.experience_text ? (
                  <p>
                    <span className="font-semibold text-yale-blue">অভিজ্ঞতা: </span>
                    {settings.experience_text}
                  </p>
                ) : null}
                {settings.location ? (
                  <p className="flex items-center gap-1.5">
                    <MapPin className="h-4 w-4 text-stormy-teal" aria-hidden="true" />
                    {settings.location}
                  </p>
                ) : null}
                {settings.availability ? (
                  <p className="text-ink-muted">{settings.availability}</p>
                ) : null}
              </div>

              {externalLinks.length > 0 ? (
                <div className="mt-5 border-t border-dust-grey/70 pt-4">
                  <p className="mb-2.5 text-xs font-semibold text-yale-blue">
                    প্রোফাইল লিংক
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {externalLinks.map((link) => (
                      <a
                        key={`${link.label}-${link.url}`}
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-[var(--radius-sm)] border border-dust-grey bg-surface-muted px-3 py-1.5 text-xs font-medium text-graphite transition-colors hover:border-stormy-teal hover:text-yale-blue"
                      >
                        {link.label}
                      </a>
                    ))}
                  </div>
                </div>
              ) : null}
            </Card>
          </div>
        </div>
      </Container>
    </section>
  );
}
