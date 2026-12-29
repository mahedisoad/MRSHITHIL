import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import { Container } from "@/components/ui/container";
import { Card } from "@/components/ui/card";
import { SectionHeader } from "@/components/ui/section-header";
import { buttonClasses } from "@/components/ui/button";
import { getActiveServicesWithExamples } from "@/lib/queries/public";
import { formatBdt } from "@/lib/format";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "সেবাসমূহ",
};

export default async function ServicesPage() {
  const services = await getActiveServicesWithExamples();

  return (
    <section className="py-14 sm:py-20">
      <Container>
        <SectionHeader
          eyebrow="সেবা"
          title="প্রদানকৃত সেবাসমূহ"
          description="আবাসিক ও বাণিজ্যিক স্থাপনার জন্য নকশা ও 3D ভিজ্যুয়ালাইজেশন সেবা।"
        />

        {services.length > 0 ? (
          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((service) => {
              const img = service.thumb_url || service.image_url;
              return (
                <Card
                  key={service.id}
                  interactive
                  tabIndex={0}
                  className="flex flex-col overflow-hidden border-dust-grey bg-white focus:outline-none"
                >
                  {img ? (
                    <div className="aspect-[16/9] overflow-hidden border-b border-dust-grey bg-surface-muted">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={img}
                        alt={service.title}
                        loading="lazy"
                        decoding="async"
                        className="interactive-card-media h-full w-full object-cover"
                      />
                    </div>
                  ) : null}
                  <div className="flex flex-1 flex-col p-6">
                    {!img ? (
                      <span className="inline-flex h-10 w-10 items-center justify-center rounded-[var(--radius-sm)] bg-accent-soft text-stormy-teal">
                        <Sparkles className="h-5 w-5" aria-hidden="true" />
                      </span>
                    ) : null}
                    <h3 className="interactive-card-title mt-4 text-lg font-semibold text-graphite">
                      {service.title}
                    </h3>
                    <p className="mt-2 flex-1 text-sm text-ink-muted">
                      {service.description}
                    </p>
                    {service.starting_price !== null ? (
                      <p className="mt-4 text-sm font-semibold text-yale-blue">
                        শুরু: {formatBdt(Number(service.starting_price))}
                      </p>
                    ) : null}

                    {service.example_projects.length > 0 ? (
                      <div className="mt-4 border-t border-dust-grey/70 pt-3">
                        <p className="mb-2 text-xs font-semibold text-yale-blue">
                          সংশ্লিষ্ট প্রজেক্ট
                        </p>
                        <ul className="space-y-1.5">
                          {service.example_projects.map((proj) => (
                            <li key={proj.id}>
                              <Link
                                href={`/projects/${encodeURIComponent(proj.slug)}`}
                                className="inline-flex items-center gap-1.5 text-xs font-medium text-graphite transition-colors hover:text-stormy-teal"
                              >
                                <ArrowRight
                                  className="h-3 w-3 shrink-0 text-stormy-teal"
                                  aria-hidden="true"
                                />
                                <span className="line-clamp-1">{proj.title}</span>
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ) : null}

                    <div className="mt-5">
                      <Link
                        href="/contact"
                        className={buttonClasses({
                          variant: "outline",
                          size: "sm",
                          className: "w-full",
                        })}
                      >
                        যোগাযোগ করুন
                      </Link>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        ) : (
          <Card className="mt-10 border-dashed border-dust-grey bg-white p-12 text-center">
            <p className="text-base font-medium text-graphite">
              সেবার বিস্তারিত তালিকা শীঘ্রই যুক্ত করা হবে
            </p>
          </Card>
        )}
      </Container>
    </section>
  );
}
