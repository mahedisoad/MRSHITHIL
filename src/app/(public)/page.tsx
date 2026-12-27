import Link from "next/link";
import { ArrowRight, Building2, Layers, MessageSquare, Sparkles } from "lucide-react";
import { Container } from "@/components/ui/container";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { SectionHeader } from "@/components/ui/section-header";
import { buttonClasses } from "@/components/ui/button";

export default function HomePage() {
  return (
    <>
      {/* Hero Section: Graphite overlay, white text, Yale Blue button */}
      <section className="relative overflow-hidden border-b border-dust-grey bg-graphite text-white">
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-arch-grid opacity-60"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-graphite/70"
        />
        <Container className="relative z-10 py-16 sm:py-24 lg:py-28">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <span className="mb-5 inline-flex items-center rounded-full border border-white/25 bg-white/10 px-3 py-0.5 text-xs font-medium text-white">
                আর্কিটেকচার ও ৩ডি স্টুডিও
              </span>
              <h1 className="text-3xl font-bold text-white sm:text-5xl lg:text-[3.25rem]">
                আর্কিটেকচারাল ডিজাইন ও ৩ডি ভিজ্যুয়ালাইজেশন
              </h1>
              <p className="mt-5 max-w-2xl text-base text-white/85 sm:text-lg">
                আধুনিক ও কার্যকর গৃহনকশা, এক্সটেরিয়র-ইন্টেরিয়র ভিজ্যুয়ালাইজেশন
                এবং বাস্তবসম্মত ৩ডি রেন্ডারিং সমাধান।
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link
                  href="/projects"
                  className={buttonClasses({ variant: "primary", size: "lg" })}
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
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[var(--radius-lg)] border border-white/20 bg-white/10 p-6 shadow-[var(--shadow-card)]">
                <div className="flex h-full flex-col items-center justify-center rounded-[var(--radius-md)] border border-dashed border-white/30 bg-graphite/40 text-center">
                  <Building2
                    className="h-10 w-10 text-white"
                    aria-hidden="true"
                  />
                  <p className="mt-3 text-sm font-medium text-white">
                    প্রধান প্রজেক্ট ছবি
                  </p>
                  <p className="mt-1 max-w-xs text-xs text-white/75">
                    শীঘ্রই এখানে নির্বাচিত আর্কিটেকচারাল ভিজ্যুয়ালাইজেশন ছবি যুক্ত
                    হবে।
                  </p>
                </div>
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* Featured Projects: White */}
      <section className="border-b border-dust-grey bg-white py-16 sm:py-20">
        <Container>
          <SectionHeader
            eyebrow="পোর্টফোলিও"
            title="নির্বাচিত প্রজেক্টসমূহ"
            description="সম্পন্ন ও চলমান নির্বাচিত আর্কিটেকচারাল এবং ৩ডি ভিজ্যুয়ালাইজেশন কাজগুলোর সংক্ষিপ্ত ঝলক।"
            action={
              <Link
                href="/projects"
                className={buttonClasses({ variant: "outline", size: "sm" })}
              >
                সব প্রজেক্ট
              </Link>
            }
          />
          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((slot) => (
              <Card
                key={slot}
                interactive
                tabIndex={0}
                className="cursor-pointer overflow-hidden border-dust-grey bg-white focus:outline-none"
              >
                <div className="aspect-[16/10] overflow-hidden border-b border-dust-grey bg-surface-muted">
                  <div className="interactive-card-media flex h-full w-full items-center justify-center text-graphite">
                    <div className="text-center">
                      <Layers className="mx-auto h-7 w-7 text-stormy-teal" aria-hidden="true" />
                      <p className="mt-2 text-xs text-graphite">প্রজেক্ট কভার ছবি</p>
                    </div>
                  </div>
                </div>
                <div className="p-5">
                  <Badge variant="accent">ক্যাটাগরি</Badge>
                  <h3 className="interactive-card-title mt-3 text-base font-semibold text-graphite">
                    প্রজেক্ট শিরোনাম {slot}
                  </h3>
                  <p className="mt-1.5 text-sm text-ink-muted">
                    প্রজেক্টের সংক্ষিপ্ত বিবরণ ও নকশার তথ্য এখানে প্রদর্শিত হবে।
                  </p>
                </div>
              </Card>
            ))}
          </div>
        </Container>
      </section>

      {/* Services Overview: Dust Grey at light opacity */}
      <section className="border-b border-dust-grey bg-surface-muted py-16 sm:py-20">
        <Container>
          <SectionHeader
            eyebrow="সেবাসমূহ"
            title="প্রধান সেবার সংক্ষিপ্ত বিবরণ"
            description="বাসা ও বাণিজ্যিক স্থাপনার জন্য পূর্ণাঙ্গ নকশা এবং ৩ডি ভিজ্যুয়ালাইজেশন সেবা।"
            action={
              <Link
                href="/services"
                className={buttonClasses({ variant: "outline", size: "sm" })}
              >
                সব সেবা দেখুন
              </Link>
            }
          />
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((slot) => (
              <Card
                key={slot}
                interactive
                tabIndex={0}
                className="cursor-pointer border-dust-grey bg-white p-6 focus:outline-none"
              >
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-[var(--radius-sm)] bg-accent-soft text-stormy-teal">
                  <Sparkles className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="interactive-card-title mt-4 text-base font-semibold text-graphite">
                  সেবার শিরোনাম {slot}
                </h3>
                <p className="mt-2 text-sm text-ink-muted">
                  সেবার বিস্তারিত বিবরণ ও প্রাসঙ্গিক কাজের উদাহরণ শীঘ্রই যুক্ত হবে।
                </p>
              </Card>
            ))}
          </div>
        </Container>
      </section>

      {/* Pricing Overview: White, featured package with Yale Blue header */}
      <section className="border-b border-dust-grey bg-white py-16 sm:py-20">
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
          <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-3">
            {[1, 2, 3].map((slot) => {
              const isFeatured = slot === 2;
              return (
                <Card
                  key={slot}
                  interactive
                  tabIndex={0}
                  className={
                    isFeatured
                      ? "flex cursor-pointer flex-col overflow-hidden border-yale-blue bg-white shadow-[var(--shadow-card)] focus:outline-none"
                      : "flex cursor-pointer flex-col overflow-hidden border-dust-grey bg-white focus:outline-none"
                  }
                >
                  {isFeatured ? (
                    <div className="flex min-h-[4.75rem] flex-col justify-center bg-yale-blue px-6 py-4 text-white">
                      <p className="text-xs font-medium text-white/85">জনপ্রিয় প্যাকেজ</p>
                      <h3 className="mt-0.5 text-base font-semibold text-white">
                        প্যাকেজ {slot}
                      </h3>
                    </div>
                  ) : (
                    <div className="flex min-h-[4.75rem] flex-col justify-center border-b border-dust-grey px-6 py-4">
                      <h3 className="interactive-card-title text-base font-semibold text-yale-blue">
                        প্যাকেজ {slot}
                      </h3>
                    </div>
                  )}
                  <div className="flex flex-1 flex-col p-6">
                    <p className="text-2xl font-bold text-graphite">৳ —</p>
                    <p className="mt-2 text-sm text-ink-muted">
                      প্যাকেজের বৈশিষ্ট্য, রিভিশন সংখ্যা এবং ডেলিভারি সময় শীঘ্রই
                      যুক্ত করা হবে।
                    </p>
                  </div>
                </Card>
              );
            })}
          </div>
        </Container>
      </section>

      {/* About Preview: Dust Grey at light opacity */}
      <section className="border-b border-dust-grey bg-surface-muted py-16 sm:py-20">
        <Container>
          <SectionHeader
            eyebrow="পরিচিতি"
            title="আমার সম্পর্কে সংক্ষিপ্ত"
            description="পেশাগত অভিজ্ঞতা, দক্ষতা এবং কাজের পদ্ধতি সম্পর্কে সংক্ষিপ্ত ধারণা।"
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
            {[
              { label: "পেশাগত অভিজ্ঞতা", note: "নকশা ও ভিজ্যুয়ালাইজেশনে দীর্ঘ অভিজ্ঞতা" },
              { label: "বিশেষ দক্ষতা", note: "আর্কিটেকচারাল প্ল্যান ও ৩ডি রেন্ডারিং" },
              { label: "কর্মপদ্ধতি", note: "স্বচ্ছ ও সময়নিষ্ঠ প্রজেক্ট ডেলিভারি" },
            ].map((item) => (
              <Card key={item.label} className="border-dust-grey bg-white p-6">
                <p className="text-base font-semibold text-graphite">{item.label}</p>
                <p className="mt-2 text-sm text-ink-muted">{item.note}</p>
              </Card>
            ))}
          </div>
        </Container>
      </section>

      {/* Testimonials: White (just before Contact CTA) */}
      <section className="border-b border-dust-grey bg-white py-16 sm:py-20">
        <Container>
          <SectionHeader
            eyebrow="মতামত"
            title="ক্লায়েন্টদের অভিজ্ঞতা"
            description="আমাদের সাথে কাজ করা ক্লায়েন্টদের অনুমোদিত মতামত ও অভিজ্ঞতা।"
            align="center"
          />
          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
            {[1, 2].map((slot) => (
              <Card key={slot} className="border-dust-grey bg-white p-6 sm:p-8">
                <MessageSquare
                  className="h-6 w-6 text-stormy-teal"
                  aria-hidden="true"
                />
                <p className="mt-4 text-sm text-ink-muted">
                  ক্লায়েন্টদের মূল্যবান মতামত শীঘ্রই এখানে যুক্ত করা হবে।
                </p>
              </Card>
            ))}
          </div>
        </Container>
      </section>

      {/* Contact CTA: Yale Blue, white text */}
      <section className="bg-yale-blue py-16 text-white sm:py-20">
        <Container className="text-center">
          <h2 className="text-2xl font-semibold text-white sm:text-3xl lg:text-4xl">
            আপনার পরবর্তী প্রজেক্ট নিয়ে কথা বলতে চান?
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-sm text-white/85 sm:text-base">
            আপনার স্বপ্নের বাড়ি বা স্থাপনার নকশা ও ৩ডি ভিজ্যুয়ালাইজেশন সম্পর্কে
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
    </>
  );
}
