import type { Metadata } from "next";
import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { Container } from "@/components/ui/container";
import { Card } from "@/components/ui/card";
import { SectionHeader } from "@/components/ui/section-header";
import { ContactForm } from "@/components/public/contact-form";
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
    ...settings.social_links
      .filter((item) => item?.label?.trim())
      .map((item) => ({
        label: item.label.trim(),
        url: safeExternalUrl(item.url),
      })),
  ].filter((item): item is { label: string; url: string } => Boolean(item.url));

  const whatsappDigits =
    settings.whatsapp_number?.replace(/[^\d]/g, "") ?? "";
  const whatsappHref = whatsappDigits
    ? `https://wa.me/${whatsappDigits}?text=${encodeURIComponent(
        "আসসালামু আলাইকুম, আপনার আর্কিটেকচার সেবা সম্পর্কে জানতে চাই।"
      )}`
    : null;

  const email = settings.email?.trim() || null;
  const phone = settings.phone?.trim() || null;
  const location = settings.location?.trim() || null;

  const hasContactDetails = Boolean(
    email || phone || location || whatsappHref || externalLinks.length > 0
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
            <ContactForm />
          </Card>

          {hasContactDetails ? (
            <Card className="border-dust-grey bg-white p-6 sm:p-8 lg:col-span-5">
              <h3 className="text-lg font-semibold text-graphite">
                যোগাযোগের তথ্য
              </h3>

              <div className="mt-5 space-y-4 text-sm text-graphite">
                {email ? (
                  <p className="flex items-center gap-2.5">
                    <Mail
                      className="h-4 w-4 shrink-0 text-stormy-teal"
                      aria-hidden="true"
                    />
                    <a
                      href={`mailto:${email}`}
                      className="text-yale-blue hover:text-stormy-teal"
                    >
                      {email}
                    </a>
                  </p>
                ) : null}
                {phone ? (
                  <p className="flex items-center gap-2.5">
                    <Phone
                      className="h-4 w-4 shrink-0 text-stormy-teal"
                      aria-hidden="true"
                    />
                    <a
                      href={`tel:${phone}`}
                      className="text-yale-blue hover:text-stormy-teal"
                    >
                      {phone}
                    </a>
                  </p>
                ) : null}
                {location ? (
                  <p className="flex items-center gap-2.5">
                    <MapPin
                      className="h-4 w-4 shrink-0 text-stormy-teal"
                      aria-hidden="true"
                    />
                    <span>{location}</span>
                  </p>
                ) : null}

                {whatsappHref ? (
                  <div className="pt-2">
                    <a
                      href={whatsappHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-11 items-center gap-2 rounded-[var(--radius-sm)] bg-success px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-success/90"
                    >
                      <MessageCircle className="h-4 w-4" aria-hidden="true" />
                      হোয়াটসঅ্যাপে বার্তা দিন
                    </a>
                  </div>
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
            </Card>
          ) : null}
        </div>
      </Container>
    </section>
  );
}
