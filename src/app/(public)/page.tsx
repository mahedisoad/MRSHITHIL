import Link from "next/link";
import {
  ArrowRight,
  Building2,
  Check,
  MessageSquare,
  Sparkles,
  Star,
} from "lucide-react";
import { Container } from "@/components/ui/container";
import { Card } from "@/components/ui/card";
import { SectionHeader } from "@/components/ui/section-header";
import { buttonClasses } from "@/components/ui/button";
import { ProjectCard } from "@/components/public/project-card";
import {
  getActivePricingPackages,
  getActiveServices,
  getFeaturedProjects,
  getPublishedTestimonials,
  getSiteSettings,
  getVisibleProfessionalTitles,
} from "@/lib/queries/public";
import { formatBdt } from "@/lib/format";
import type { HomepageSectionConfig } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [
    settings,
    titles,
    featuredProjects,
    services,
    pricingPackages,
    testimonials,
  ] = await Promise.all([
    getSiteSettings(),
    getVisibleProfessionalTitles(),
    getFeaturedProjects(6),
    getActiveServices(6),
    getActivePricingPackages(3),
    getPublishedTestimonials(4),
  ]);

  const sectionOrder: HomepageSectionConfig[] = settings.homepage_sections;

  const isEnabled = (key: HomepageSectionConfig["key"]) => {
    const found = sectionOrder.find((s) => s.key === key);
    return found ? found.enabled : true;
  };

  const renderSection = (key: HomepageSectionConfig["key"]) => {
    switch (key) {
      case "hero":
        return (
          <section
            key="hero"
            className="relative overflow-hidden border-b border-dust-grey bg-graphite text-white"
          >
            {settings.hero_image_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={settings.hero_image_url}
                alt={settings.hero_heading}
                className="absolute inset-0 h-full w-full object-cover"
              />
            ) : (
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-arch-grid opacity-60"
              />
            )}
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-graphite/72"
            />

            <Container className="relative z-10 py-16 sm:py-24 lg:py-28">
              <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
                <div className="lg:col-span-7">
                  {settings.owner_name ? (
                    <span className="mb-5 inline-flex items-center rounded-full border border-white/25 bg-white/10 px-3.5 py-1 text-xs font-medium text-white">
                      {settings.owner_name}
                      {settings.experience_text
                        ? ` • ${settings.experience_text}`
                        : ""}
                    </span>
                  ) : null}

                  <h1 className="text-3xl font-bold leading-[1.3] text-white sm:text-5xl sm:leading-[1.3] lg:text-[3.25rem] lg:leading-[1.3]">
                    {settings.hero_heading}
                  </h1>

                  {settings.headline ? (
                    <p className="mt-3 text-sm font-medium tracking-wide text-white/90 sm:text-base">
                      {settings.headline}
                    </p>
                  ) : null}

                  {titles.length > 0 ? (
                    <div className="mt-4 flex flex-wrap gap-2">
                      {titles.map((title) => (
                        <span
                          key={title.id}
                          className="rounded-full border border-white/25 bg-white/10 px-3 py-0.5 text-xs text-white/90"
                        >
                          {title.title_bn}
                        </span>
                      ))}
                    </div>
                  ) : null}

                  <p className="mt-5 max-w-2xl text-base text-white/85 sm:text-lg">
                    {settings.hero_description?.trim() ||
                      "আধুনিক ও কার্যকর গৃহনকশা, এক্সটেরিয়র-ইন্টেরিয়র ভিজ্যুয়ালাইজেশন এবং বাস্তবসম্মত 3D রেন্ডারিং সমাধান।"}
                  </p>

                  <div className="mt-8 flex flex-wrap items-center gap-3">
                    <Link
                      href="/projects"
                      className={buttonClasses({
                        variant: "primary",
                        size: "lg",
                      })}
                    >
                      পোর্টফোলিও দেখুন
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                    <Link
                      href="/contact"
                      className="inline-flex min-h-12 items-center justify-center rounded-[var(--radius-sm)] border border-white/40 px-7 py-3 text-base font-medium text-white transition-colors duration-200 hover:border-white hover:bg-white/10"
                    >
                      যোগাযোগ করুন
                    </Link>
                  </div>
                </div>

                <div className="lg:col-span-5">
                  <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[var(--radius-lg)] border border-white/20 bg-white/10 p-4 shadow-[var(--shadow-card)] sm:p-5">
                    {settings.hero_image_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={settings.hero_image_url}
                        alt={settings.owner_name || settings.hero_heading}
                        className="h-full w-full rounded-[var(--radius-md)] object-cover"
                      />
                    ) : (
                      <div className="flex h-full flex-col items-center justify-center rounded-[var(--radius-md)] border border-dashed border-white/30 bg-graphite/40 p-6 text-center">
                        <Building2
                          className="h-10 w-10 text-white"
                          aria-hidden="true"
                        />
                        <p className="mt-3 text-sm font-medium text-white">
                          প্রধান প্রজেক্ট ছবি
                        </p>
                        <p className="mt-1 max-w-xs text-xs text-white/75">
                          শীঘ্রই এখানে নির্বাচিত আর্কিটেকচারাল ভিজ্যুয়ালাইজেশন ছবি
                          যুক্ত হবে।
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </Container>
          </section>
        );

      case "projects":
        return (
          <section
            key="projects"
            className="border-b border-dust-grey bg-white py-16 sm:py-20"
          >
            <Container>
              <SectionHeader
                eyebrow="পোর্টফোলিও"
                title="নির্বাচিত প্রজেক্টসমূহ"
                description="সম্পন্ন ও চলমান নির্বাচিত আর্কিটেকচারাল এবং 3D ভিজ্যুয়ালাইজেশন কাজগুলোর সংক্ষিপ্ত ঝলক।"
                action={
                  <Link
                    href="/projects"
                    className={buttonClasses({ variant: "outline", size: "sm" })}
                  >
                    সব প্রজেক্ট
                  </Link>
                }
              />

              {featuredProjects.length > 0 ? (
                <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {featuredProjects.map((project) => (
                    <ProjectCard key={project.id} project={project} />
                  ))}
                </div>
              ) : (
                <Card className="mt-8 border-dashed border-dust-grey bg-white p-10 text-center">
                  <p className="text-base font-medium text-graphite">
                    নতুন প্রজেক্ট শীঘ্রই যুক্ত করা হবে
                  </p>
                  <p className="mt-1.5 text-sm text-ink-muted">
                    সম্পন্ন কাজ ও গ্যালারি ছবি দেখতে কিছুদিন পর আবার ভিজিট করুন।
                  </p>
                </Card>
              )}
            </Container>
          </section>
        );

      case "services":
        return (
          <section
            key="services"
            className="border-b border-dust-grey bg-surface-muted py-16 sm:py-20"
          >
            <Container>
              <SectionHeader
                eyebrow="সেবাসমূহ"
                title="প্রধান সেবার সংক্ষিপ্ত বিবরণ"
                description="বাসা ও বাণিজ্যিক স্থাপনার জন্য পূর্ণাঙ্গ নকশা এবং 3D ভিজ্যুয়ালাইজেশন সেবা।"
                action={
                  <Link
                    href="/services"
                    className={buttonClasses({ variant: "outline", size: "sm" })}
                  >
                    সব সেবা দেখুন
                  </Link>
                }
              />

              {services.length > 0 ? (
                <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {services.map((service) => {
                    const img = service.thumb_url || service.image_url;
                    return (
                      <Card
                        key={service.id}
                        interactive
                        tabIndex={0}
                        className="flex cursor-pointer flex-col overflow-hidden border-dust-grey bg-white focus:outline-none"
                      >
                        {img ? (
                          <div className="aspect-[16/9] overflow-hidden border-b border-dust-grey bg-surface-muted">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={img}
                              alt={service.title}
                              loading="lazy"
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
                          <h3 className="interactive-card-title mt-4 text-base font-semibold text-graphite">
                            {service.title}
                          </h3>
                          <p className="mt-2 line-clamp-3 flex-1 text-sm text-ink-muted">
                            {service.description}
                          </p>
                          {service.starting_price !== null ? (
                            <p className="mt-4 text-sm font-semibold text-yale-blue">
                              শুরু: {formatBdt(Number(service.starting_price))}
                            </p>
                          ) : null}
                        </div>
                      </Card>
                    );
                  })}
                </div>
              ) : (
                <Card className="mt-8 border-dashed border-dust-grey bg-white p-10 text-center">
                  <p className="text-base font-medium text-graphite">
                    সেবার বিস্তারিত তালিকা শীঘ্রই যুক্ত করা হবে
                  </p>
                </Card>
              )}
            </Container>
          </section>
        );

      case "pricing":
        return (
          <section
            key="pricing"
            className="border-b border-dust-grey bg-white py-16 sm:py-20"
          >
            <Container>
              <SectionHeader
                eyebrow="মূল্য তালিকা"
                title="প্যাকেজসমূহ"
                description="আপনার প্রজেক্টের ধরন ও প্রয়োজন অনুযায়ী বাংলাদেশি টাকায় (৳) সাজানো ডিজাইন প্যাকেজ।"
                action={
                  <Link
                    href="/pricing"
                    className={buttonClasses({ variant: "outline", size: "sm" })}
                  >
                    সব প্যাকেজ দেখুন
                  </Link>
                }
              />

              {pricingPackages.length > 0 ? (
                <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-3">
                  {pricingPackages.map((pkg) => (
                    <Card
                      key={pkg.id}
                      interactive
                      tabIndex={0}
                      className={
                        pkg.is_featured
                          ? "flex cursor-pointer flex-col overflow-hidden border-yale-blue bg-white shadow-[var(--shadow-card)] focus:outline-none"
                          : "flex cursor-pointer flex-col overflow-hidden border-dust-grey bg-white focus:outline-none"
                      }
                    >
                      {pkg.is_featured ? (
                        <div className="flex min-h-[4.75rem] flex-col justify-center bg-yale-blue px-6 py-4 text-white">
                          <p className="text-xs font-medium text-white/85">
                            জনপ্রিয় প্যাকেজ
                          </p>
                          <h3 className="mt-0.5 text-base font-semibold text-white">
                            {pkg.name}
                          </h3>
                        </div>
                      ) : (
                        <div className="flex min-h-[4.75rem] flex-col justify-center border-b border-dust-grey px-6 py-4">
                          <h3 className="interactive-card-title text-base font-semibold text-yale-blue">
                            {pkg.name}
                          </h3>
                        </div>
                      )}

                      <div className="flex flex-1 flex-col p-6">
                        <p className="text-2xl font-bold text-graphite">
                          {formatBdt(Number(pkg.price_bdt))}
                        </p>
                        {pkg.short_description ? (
                          <p className="mt-2 text-sm text-ink-muted">
                            {pkg.short_description}
                          </p>
                        ) : null}

                        {pkg.features.length > 0 ? (
                          <ul className="mt-4 space-y-2 text-sm text-graphite">
                            {pkg.features.slice(0, 5).map((feature, idx) => (
                              <li key={idx} className="flex items-start gap-2">
                                <Check
                                  className="mt-0.5 h-4 w-4 shrink-0 text-stormy-teal"
                                  aria-hidden="true"
                                />
                                <span>{feature}</span>
                              </li>
                            ))}
                          </ul>
                        ) : null}

                        <div className="mt-auto flex flex-wrap gap-x-4 gap-y-1 border-t border-dust-grey/70 pt-4 text-xs text-ink-muted">
                          {pkg.revisions ? (
                            <span>রিভিশন: {pkg.revisions}</span>
                          ) : null}
                          {pkg.delivery_time ? (
                            <span>ডেলিভারি: {pkg.delivery_time}</span>
                          ) : null}
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              ) : (
                <Card className="mt-8 border-dashed border-dust-grey bg-white p-10 text-center">
                  <p className="text-base font-medium text-graphite">
                    প্যাকেজ ও মূল্য তালিকা শীঘ্রই যুক্ত করা হবে
                  </p>
                </Card>
              )}
            </Container>
          </section>
        );

      case "about":
        return (
          <section
            key="about"
            className="border-b border-dust-grey bg-surface-muted py-16 sm:py-20"
          >
            <Container>
              <SectionHeader
                eyebrow="পরিচিতি"
                title="আমার সম্পর্কে সংক্ষিপ্ত"
                description={
                  settings.about_bio?.trim() ||
                  "পেশাগত অভিজ্ঞতা, দক্ষতা এবং কাজের পদ্ধতি সম্পর্কে সংক্ষিপ্ত ধারণা।"
                }
                action={
                  <Link
                    href="/about"
                    className={buttonClasses({ variant: "outline", size: "sm" })}
                  >
                    বিস্তারিত দেখুন
                  </Link>
                }
              />

              <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
                <Card className="border-dust-grey bg-white p-6">
                  <p className="text-xs font-medium text-yale-blue">
                    অভিজ্ঞতা
                  </p>
                  <p className="mt-2 text-base font-semibold text-graphite">
                    {settings.experience_text?.trim() || "—"}
                  </p>
                </Card>

                <Card className="border-dust-grey bg-white p-6">
                  <p className="text-xs font-medium text-yale-blue">
                    অবস্থান ও প্রাপ্যতা
                  </p>
                  <p className="mt-2 text-base font-semibold text-graphite">
                    {settings.location || "বাংলাদেশ"}
                  </p>
                  {settings.availability ? (
                    <p className="mt-1 text-sm text-ink-muted">
                      {settings.availability}
                    </p>
                  ) : null}
                </Card>

                <Card className="border-dust-grey bg-white p-6">
                  <p className="text-xs font-medium text-yale-blue">
                    পেশাগত পদবি
                  </p>
                  {titles.length > 0 ? (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {titles.map((title) => (
                        <span
                          key={title.id}
                          className="rounded-full border border-dust-grey bg-surface-muted px-2.5 py-0.5 text-xs font-medium text-graphite"
                        >
                          {title.title_bn}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="mt-2 text-sm text-ink-muted">
                      {settings.headline || "আর্কিটেকচার ও 3D ভিজ্যুয়ালাইজেশন"}
                    </p>
                  )}
                </Card>
              </div>
            </Container>
          </section>
        );

      case "testimonials":
        return (
          <section
            key="testimonials"
            className="border-b border-dust-grey bg-white py-16 sm:py-20"
          >
            <Container>
              <SectionHeader
                eyebrow="মতামত"
                title="ক্লায়েন্টদের অভিজ্ঞতা"
                description="আমাদের সাথে কাজ করা ক্লায়েন্টদের অনুমোদিত মতামত ও অভিজ্ঞতা।"
                align="center"
              />

              {testimonials.length > 0 ? (
                <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
                  {testimonials.map((item) => (
                    <Card
                      key={item.id}
                      className="flex flex-col border-dust-grey bg-white p-6 sm:p-8"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <MessageSquare
                          className="h-6 w-6 text-stormy-teal"
                          aria-hidden="true"
                        />
                        {item.rating ? (
                          <div
                            className="flex items-center gap-0.5 text-yale-blue"
                            aria-label={`${item.rating} এর মধ্যে ৫ স্টার`}
                          >
                            {Array.from({ length: item.rating }).map((_, i) => (
                              <Star
                                key={i}
                                className="h-4 w-4 fill-current"
                                aria-hidden="true"
                              />
                            ))}
                          </div>
                        ) : null}
                      </div>

                      <p className="mt-4 flex-1 text-sm text-graphite sm:text-base">
                        “{item.content}”
                      </p>

                      <div className="mt-5 flex items-center gap-3 border-t border-dust-grey/70 pt-4">
                        {item.client_image_url ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={item.client_image_url}
                            alt={item.client_name}
                            loading="lazy"
                            className="h-10 w-10 rounded-full object-cover"
                          />
                        ) : null}
                        <div>
                          <p className="text-sm font-semibold text-graphite">
                            {item.client_name}
                          </p>
                          {item.client_designation ? (
                            <p className="text-xs text-ink-muted">
                              {item.client_designation}
                            </p>
                          ) : null}
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              ) : (
                <Card className="mt-10 border-dashed border-dust-grey bg-white p-10 text-center">
                  <p className="text-sm text-ink-muted">
                    ক্লায়েন্টদের মূল্যবান মতামত শীঘ্রই এখানে যুক্ত করা হবে।
                  </p>
                </Card>
              )}
            </Container>
          </section>
        );

      case "contact_cta":
        return (
          <section
            key="contact_cta"
            className="bg-yale-blue py-16 text-white sm:py-20"
          >
            <Container className="text-center">
              <h2 className="text-2xl font-semibold text-white sm:text-3xl lg:text-4xl">
                আপনার পরবর্তী প্রজেক্ট নিয়ে কথা বলতে চান?
              </h2>
              <p className="mx-auto mt-4 max-w-2xl text-sm text-white/85 sm:text-base">
                আপনার স্বপ্নের বাড়ি বা স্থাপনার নকশা ও 3D ভিজ্যুয়ালাইজেশন সম্পর্কে
                আলোচনা করতে যোগাযোগ করুন।
              </p>
              <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                <Link
                  href="/contact"
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-[var(--radius-sm)] bg-white px-7 py-3 text-base font-medium text-yale-blue transition-colors duration-200 hover:bg-stormy-teal hover:text-white"
                >
                  যোগাযোগ করুন
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  href="/projects"
                  className="inline-flex min-h-12 items-center justify-center rounded-[var(--radius-sm)] border border-white/35 px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-white/10"
                >
                  প্রজেক্ট দেখুন
                </Link>
              </div>
            </Container>
          </section>
        );

      default:
        return null;
    }
  };

  return (
    <>
      {sectionOrder
        .filter((section) => isEnabled(section.key))
        .map((section) => renderSection(section.key))}
    </>
  );
}
