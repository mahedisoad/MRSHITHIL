import type { Metadata } from "next";
import Link from "next/link";
import { Check } from "lucide-react";
import { Container } from "@/components/ui/container";
import { Card } from "@/components/ui/card";
import { SectionHeader } from "@/components/ui/section-header";
import { buttonClasses } from "@/components/ui/button";
import { getActivePricingPackages } from "@/lib/queries/public";
import { formatBdt } from "@/lib/format";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "মূল্য তালিকা",
};

export default async function PricingPage() {
  const packages = await getActivePricingPackages();

  return (
    <section className="py-14 sm:py-20">
      <Container>
        <SectionHeader
          eyebrow="মূল্য তালিকা"
          title="ডিজাইন প্যাকেজসমূহ (৳)"
          description="আপনার প্রজেক্টের প্রয়োজন অনুযায়ী সাজানো ডিজাইন ও রেন্ডারিং প্যাকেজ।"
        />

        {packages.length > 0 ? (
          <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-3">
            {packages.map((pkg) => (
              <Card
                key={pkg.id}
                interactive
                tabIndex={0}
                className={
                  pkg.is_featured
                    ? "flex flex-col overflow-hidden border-yale-blue bg-white shadow-[var(--shadow-card)] focus:outline-none"
                    : "flex flex-col overflow-hidden border-dust-grey bg-white focus:outline-none"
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
                  {pkg.thumb_url || pkg.image_url ? (
                    <div className="mb-4 aspect-[16/9] overflow-hidden rounded-[var(--radius-sm)] border border-dust-grey bg-surface-muted">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={pkg.thumb_url || pkg.image_url || ""}
                        alt={pkg.name}
                        loading="lazy"
                        decoding="async"
                        className="interactive-card-media h-full w-full object-cover"
                      />
                    </div>
                  ) : null}
                  <p className="text-3xl font-bold text-graphite">
                    {formatBdt(Number(pkg.price_bdt))}
                  </p>
                  {pkg.short_description ? (
                    <p className="mt-2 text-sm text-ink-muted">
                      {pkg.short_description}
                    </p>
                  ) : null}

                  {pkg.features.length > 0 ? (
                    <ul className="mt-5 space-y-2.5 text-sm text-graphite">
                      {pkg.features.map((feature, idx) => (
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

                  <div className="mt-auto space-y-4 pt-6">
                    <div className="flex flex-wrap gap-x-4 gap-y-1 border-t border-dust-grey/70 pt-4 text-xs text-ink-muted">
                      {pkg.revisions ? (
                        <span>রিভিশন: {pkg.revisions}</span>
                      ) : null}
                      {pkg.delivery_time ? (
                        <span>ডেলিভারি: {pkg.delivery_time}</span>
                      ) : null}
                    </div>
                    <Link
                      href="/contact"
                      className={buttonClasses({
                        variant: pkg.is_featured ? "primary" : "outline",
                        size: "md",
                        className: "w-full",
                      })}
                    >
                      অর্ডার / আলোচনা করুন
                    </Link>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="mt-10 border-dashed border-dust-grey bg-white p-12 text-center">
            <p className="text-base font-medium text-graphite">
              প্যাকেজ ও মূল্য তালিকা শীঘ্রই যুক্ত করা হবে
            </p>
          </Card>
        )}
      </Container>
    </section>
  );
}
