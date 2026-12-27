import type { Metadata } from "next";
import { Container } from "@/components/ui/container";
import { Card } from "@/components/ui/card";
import { SectionHeader } from "@/components/ui/section-header";

export const metadata: Metadata = {
  title: "আমার সম্পর্কে",
};

export default function AboutPage() {
  return (
    <section className="py-14 sm:py-20">
      <Container>
        <SectionHeader
          eyebrow="পরিচিতি"
          title="আমার সম্পর্কে"
          description="জীবনী, অভিজ্ঞতা, দক্ষতা, পেশাগত পদবি এবং কাজের পদ্ধতি অ্যাডমিন ড্যাশবোর্ড থেকে সম্পাদনা করা হবে (ফেজ ৩)।"
        />
        <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-3">
          <Card className="p-6 lg:col-span-2">
            <h3 className="text-lg font-semibold text-ink">পেশাগত জীবনী</h3>
            <p className="mt-3 text-sm text-ink-muted">
              এই অংশে ডাটাবেজ থেকে মালিকের বিস্তারিত পরিচিতি ও কর্মপদ্ধতি প্রদর্শিত হবে।
            </p>
          </Card>
          <Card className="p-6">
            <h3 className="text-lg font-semibold text-ink">প্রোফাইল ছবি স্থান</h3>
            <div className="mt-4 flex aspect-square items-center justify-center rounded-[var(--radius-sm)] border border-dashed border-border-strong bg-surface-muted text-xs text-ink-subtle">
              অ্যাডমিন থেকে আপলোড করা হবে
            </div>
          </Card>
        </div>
      </Container>
    </section>
  );
}
