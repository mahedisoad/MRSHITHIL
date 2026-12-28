import type { Metadata } from "next";
import { Mail, MapPin, Phone } from "lucide-react";
import { Container } from "@/components/ui/container";
import { Card } from "@/components/ui/card";
import { SectionHeader } from "@/components/ui/section-header";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { getSiteSettings } from "@/lib/queries/public";
import { safeExternalUrl } from "@/lib/format";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "যোগাযোগ",
};

export default async function ContactPage() {
  const settings = await getSiteSettings();

  const externalLinks = [
    { label: "Behance", url: safeExternalUrl(settings.behance_url) },
    { label: "Fiverr", url: safeExternalUrl(settings.fiverr_url) },
    ...settings.social_links.map((item) => ({
      label: item.label,
      url: safeExternalUrl(item.url),
    })),
  ].filter((item): item is { label: string; url: string } => Boolean(item.url));

  const hasContactDetails = Boolean(
    settings.email || settings.phone || settings.location || externalLinks.length > 0
  );

  return (
    <section className="py-14 sm:py-20">
      <Container>
        <SectionHeader
          eyebrow="যোগাযোগ"
          title="বার্তা পাঠান"
          description="আপনার প্রজেক্টের বিস্তারিত জানিয়ে আমাদের কাছে বার্তা পাঠান।"
        />
        <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <Card className="border-dust-grey bg-white p-6 sm:p-8 lg:col-span-7">
            <form className="space-y-5" aria-label="যোগাযোগ ফর্ম">
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="mb-1.5 block text-sm font-medium text-ink"
                  >
                    নাম
                  </label>
                  <Input id="contact-name" placeholder="আপনার নাম লিখুন" disabled />
                </div>
                <div>
                  <label
                    htmlFor="contact-email"
                    className="mb-1.5 block text-sm font-medium text-ink"
                  >
                    ইমেইল
                  </label>
                  <Input
                    id="contact-email"
                    type="email"
                    placeholder="আপনার ইমেইল লিখুন"
                    disabled
                  />
                </div>
              </div>
              <div>
                <label
                  htmlFor="contact-subject"
                  className="mb-1.5 block text-sm font-medium text-ink"
                >
                  বিষয়
                </label>
                <Input id="contact-subject" placeholder="বার্তার বিষয়" disabled />
              </div>
              <div>
                <label
                  htmlFor="contact-message"
                  className="mb-1.5 block text-sm font-medium text-ink"
                >
                  বার্তা
                </label>
                <Textarea
                  id="contact-message"
                  placeholder="আপনার প্রজেক্ট সম্পর্কে লিখুন..."
                  disabled
                />
              </div>
              <Button type="button" variant="primary" size="md" disabled>
                বার্তা পাঠান
              </Button>
            </form>
          </Card>

          <Card className="border-dust-grey bg-white p-6 sm:p-8 lg:col-span-5">
            <h3 className="text-lg font-semibold text-graphite">যোগাযোগের তথ্য</h3>

            {hasContactDetails ? (
              <div className="mt-5 space-y-4 text-sm text-graphite">
                {settings.email ? (
                  <p className="flex items-center gap-2.5">
                    <Mail className="h-4 w-4 shrink-0 text-stormy-teal" aria-hidden="true" />
                    <a
                      href={`mailto:${settings.email}`}
                      className="text-yale-blue hover:text-stormy-teal"
                    >
                      {settings.email}
                    </a>
                  </p>
                ) : null}
                {settings.phone ? (
                  <p className="flex items-center gap-2.5">
                    <Phone className="h-4 w-4 shrink-0 text-stormy-teal" aria-hidden="true" />
                    <a
                      href={`tel:${settings.phone}`}
                      className="text-yale-blue hover:text-stormy-teal"
                    >
                      {settings.phone}
                    </a>
                  </p>
                ) : null}
                {settings.location ? (
                  <p className="flex items-center gap-2.5">
                    <MapPin className="h-4 w-4 shrink-0 text-stormy-teal" aria-hidden="true" />
                    <span>{settings.location}</span>
                  </p>
                ) : null}

                {externalLinks.length > 0 ? (
                  <div className="border-t border-dust-grey/70 pt-4">
                    <p className="mb-2.5 text-xs font-semibold text-yale-blue">
                      প্রোফাইল ও সোশ্যাল লিংক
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
              </div>
            ) : (
              <p className="mt-3 text-sm text-ink-muted">
                ইমেইল, ফোন নম্বর, হোয়াটসঅ্যাপ ও সোশ্যাল প্রোফাইলের তথ্য শীঘ্রই
                এখানে যুক্ত করা হবে।
              </p>
            )}
          </Card>
        </div>
      </Container>
    </section>
  );
}
