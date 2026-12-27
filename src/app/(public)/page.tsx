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
                ফেজ ১ • লেআউট ও ডিজাইন সিস্টেম
              </span>
              <h1 className="text-3xl font-bold text-white sm:text-5xl lg:text-[3.25rem]">
                আর্কিটেকচারাল ডিজাইন ও ৩ডি ভিজ্যুয়ালাইজেশন
              </h1>
              <p className="mt-5 max-w-2xl text-base text-white/85 sm:text-lg">
                এই অংশে মালিকের নাম, সম্পাদনাযোগ্য হেডলাইন, পেশাগত পদবি ও সংক্ষিপ্ত
                পরিচিতি পরবর্তী ধাপে ডাটাবেজ এবং অ্যাডমিন ড্যাশবোর্ড থেকে লোড হবে।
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
                    হিরো ইমেজ স্থান
                  </p>
                  <p className="mt-1 max-w-xs text-xs text-white/75">
                    অ্যাডমিন প্যানেল থেকে আপলোড করা মূল আর্কিটেকচারাল ছবি এখানে
                    প্রদর্শিত হবে।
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
            description="ফেজ ৪-এ অ্যাডমিন থেকে প্রকাশিত এবং ফিচার্ড করা প্রজেক্টগুলো এখানে প্রদর্শিত হবে।"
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
              <Card key={slot} className="overflow-hidden border-dust-grey bg-white">
                <div className="flex aspect-[16/10] items-center justify-center border-b border-dust-grey bg-surface-muted text-graphite">
                  <div className="text-center">
                    <Layers className="mx-auto h-7 w-7 text-stormy-teal" aria-hidden="true" />
                    <p className="mt-2 text-xs text-graphite">প্রজেক্ট কভার স্থান</p>
                  </div>
                </div>
                <div className="p-5">
                  <Badge variant="accent">ক্যাটাগরি</Badge>
                  <div className="mt-3 h-5 w-3/4 rounded bg-skeleton" />
                  <div className="mt-2 h-4 w-full rounded bg-surface-muted" />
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
            description="ফেজ ৫-এ অ্যাডমিন প্যানেল থেকে সক্রিয় করা সেবাসমূহ এখানে দেখা যাবে।"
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
              <Card key={slot} className="border-dust-grey bg-white p-6">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-[var(--radius-sm)] bg-accent-soft text-stormy-teal">
                  <Sparkles className="h-5 w-5" aria-hidden="true" />
                </span>
                <p className="mt-4 text-base font-semibold text-graphite">
                  সেবার কাঠামো {slot}
                </p>
                <p className="mt-2 text-sm text-ink-muted">
                  সেবার নাম, বিবরণ, ছবি এবং শুরুর মূল্য ডাটাবেজ থেকে লোড হবে।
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
            description="বাংলাদেশি টাকায় (৳) নির্ধারিত প্যাকেজগুলো ফেজ ৫-এ অ্যাডমিন থেকে যুক্ত করা যাবে।"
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
                  className={
                    isFeatured
                      ? "flex flex-col overflow-hidden border-yale-blue bg-white shadow-[var(--shadow-card)]"
                      : "flex flex-col overflow-hidden border-dust-grey bg-white"
                  }
                >
                  {isFeatured ? (
                    <div className="bg-yale-blue px-6 py-4 text-white">
                      <p className="text-xs font-medium text-white/85">ফিচার্ড প্যাকেজ</p>
                      <p className="mt-0.5 text-base font-semibold text-white">
                        প্যাকেজ স্থান {slot}
                      </p>
                    </div>
                  ) : (
                    <div className="border-b border-dust-grey px-6 py-4">
                      <p className="text-sm font-medium text-yale-blue">
                        প্যাকেজ স্থান {slot}
                      </p>
                    </div>
                  )}
                  <div className="flex flex-1 flex-col p-6">
                    <p className="text-2xl font-bold text-graphite">৳ —</p>
                    <p className="mt-2 text-sm text-ink-muted">
                      বৈশিষ্ট্য, রিভিশন সংখ্যা এবং ডেলিভারি সময় অ্যাডমিন প্যানেল
                      থেকে নির্ধারণ করা হবে।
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
            description="জীবনী, অভিজ্ঞতার বছর এবং অ্যাডমিন-নিয়ন্ত্রিত পেশাগত পদবিগুলো ফেজ ৩-এ ডাটাবেজ থেকে যুক্ত হবে।"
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
              { label: "পেশাগত অভিজ্ঞতা", note: "অ্যাডমিন থেকে সম্পাদনাযোগ্য" },
              { label: "পেশাগত পদবি", note: "যোগ, সম্পাদনা, লুকানো ও ক্রমবিন্যাস" },
              { label: "কর্মপদ্ধতি", note: "অ্যাডমিন সেটিংস থেকে নিয়ন্ত্রিত" },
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
            description="অ্যাডমিন অনুমোদিত টেস্টিমোনিয়ালসমূহ ফেজ ৭-এ এখানে প্রদর্শিত হবে।"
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
                  এই অংশটি অনুমোদিত ক্লায়েন্ট মতামতের জন্য সংরক্ষিত। কোনো কাল্পনিক
                  ক্লায়েন্ট নাম বা রিভিউ ব্যবহার করা হয়নি।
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
            প্রজেক্টের প্রয়োজনীয়তা জানাতে যোগাযোগ ফর্ম ব্যবহার করুন অথবা পরবর্তী ধাপে
            যুক্ত হওয়া হোয়াটসঅ্যাপ বাটনে সরাসরি বার্তা পাঠান।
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
              href="/admin"
              className="inline-flex min-h-12 items-center justify-center rounded-[var(--radius-sm)] border border-white/35 px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-white/10"
            >
              অ্যাডমিন শেল দেখুন
            </Link>
          </div>
        </Container>
      </section>
    </>
  );
}
