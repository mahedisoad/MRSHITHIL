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
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-border bg-arch-grid">
        <Container className="py-16 sm:py-24 lg:py-28">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <Badge variant="accent" className="mb-5">
                ফেজ ১ • লেআউট ও ডিজাইন সিস্টেম
              </Badge>
              <h1 className="text-3xl font-bold text-ink sm:text-5xl lg:text-[3.25rem]">
                আর্কিটেকচারাল ডিজাইন ও ৩ডি ভিজ্যুয়ালাইজেশন
              </h1>
              <p className="mt-5 max-w-2xl text-base text-ink-muted sm:text-lg">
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
                  className={buttonClasses({ variant: "outline", size: "lg" })}
                >
                  যোগাযোগ করুন
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[var(--radius-lg)] border border-border-strong bg-surface-muted p-6 shadow-[var(--shadow-card)]">
                <div className="flex h-full flex-col items-center justify-center rounded-[var(--radius-md)] border border-dashed border-border-strong bg-canvas/70 text-center">
                  <Building2
                    className="h-10 w-10 text-accent"
                    aria-hidden="true"
                  />
                  <p className="mt-3 text-sm font-medium text-ink">
                    হিরো ইমেজ স্থান
                  </p>
                  <p className="mt-1 max-w-xs text-xs text-ink-subtle">
                    অ্যাডমিন প্যানেল থেকে আপলোড করা মূল আর্কিটেকচারাল ছবি এখানে
                    প্রদর্শিত হবে।
                  </p>
                </div>
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* About Preview */}
      <section className="border-b border-border bg-surface py-16 sm:py-20">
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
              <Card key={item.label} className="p-6">
                <p className="text-base font-semibold text-ink">{item.label}</p>
                <p className="mt-2 text-sm text-ink-muted">{item.note}</p>
              </Card>
            ))}
          </div>
        </Container>
      </section>

      {/* Featured Projects */}
      <section className="border-b border-border bg-canvas py-16 sm:py-20">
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
              <Card key={slot} className="overflow-hidden">
                <div className="flex aspect-[16/10] items-center justify-center border-b border-border bg-surface-muted text-ink-subtle">
                  <div className="text-center">
                    <Layers className="mx-auto h-7 w-7 opacity-60" aria-hidden="true" />
                    <p className="mt-2 text-xs">প্রজেক্ট কভার স্থান</p>
                  </div>
                </div>
                <div className="p-5">
                  <div className="h-4 w-24 rounded bg-surface-muted" />
                  <div className="mt-3 h-5 w-3/4 rounded bg-surface-muted" />
                  <div className="mt-2 h-4 w-full rounded bg-surface-muted/70" />
                </div>
              </Card>
            ))}
          </div>
        </Container>
      </section>

      {/* Services Overview */}
      <section className="border-b border-border bg-surface py-16 sm:py-20">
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
              <Card key={slot} className="p-6">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-[var(--radius-sm)] bg-accent-soft text-accent">
                  <Sparkles className="h-5 w-5" aria-hidden="true" />
                </span>
                <p className="mt-4 text-base font-semibold text-ink">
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

      {/* Pricing Overview */}
      <section className="border-b border-border bg-canvas py-16 sm:py-20">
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
            {[1, 2, 3].map((slot) => (
              <Card key={slot} className="flex flex-col p-6">
                <p className="text-sm font-medium text-accent">প্যাকেজ স্থান {slot}</p>
                <p className="mt-2 text-2xl font-bold text-ink">৳ —</p>
                <p className="mt-2 text-sm text-ink-muted">
                  বৈশিষ্ট্য, রিভিশন সংখ্যা এবং ডেলিভারি সময় অ্যাডমিন প্যানেল থেকে
                  নির্ধারণ করা হবে।
                </p>
              </Card>
            ))}
          </div>
        </Container>
      </section>

      {/* Testimonials */}
      <section className="border-b border-border bg-surface py-16 sm:py-20">
        <Container>
          <SectionHeader
            eyebrow="মতামত"
            title="ক্লায়েন্টদের অভিজ্ঞতা"
            description="অ্যাডমিন অনুমোদিত টেস্টিমোনিয়ালসমূহ ফেজ ৭-এ এখানে প্রদর্শিত হবে।"
            align="center"
          />
          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
            {[1, 2].map((slot) => (
              <Card key={slot} className="p-6 sm:p-8">
                <MessageSquare
                  className="h-6 w-6 text-accent/70"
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

      {/* Contact CTA */}
      <section className="bg-ink py-16 text-surface sm:py-20">
        <Container className="text-center">
          <h2 className="text-2xl font-semibold text-surface sm:text-3xl lg:text-4xl">
            আপনার পরবর্তী প্রজেক্ট নিয়ে কথা বলতে চান?
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-sm text-surface/75 sm:text-base">
            প্রজেক্টের প্রয়োজনীয়তা জানাতে যোগাযোগ ফর্ম ব্যবহার করুন অথবা পরবর্তী ধাপে
            যুক্ত হওয়া হোয়াটসঅ্যাপ বাটনে সরাসরি বার্তা পাঠান।
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/contact"
              className={buttonClasses({
                variant: "secondary",
                size: "lg",
              })}
            >
              যোগাযোগ করুন
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href="/admin"
              className="inline-flex min-h-12 items-center justify-center rounded-[var(--radius-sm)] border border-surface/25 px-6 py-3 text-sm font-medium text-surface transition-colors hover:bg-surface/10"
            >
              অ্যাডমিন শেল দেখুন
            </Link>
          </div>
        </Container>
      </section>
    </>
  );
}
