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
          description="পেশাগত অভিজ্ঞতা, দক্ষতা ও কাজের পদ্ধতি সম্পর্কে বিস্তারিত তথ্য।"
        />
        <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-3">
          <Card className="p-6 lg:col-span-2">
            <h3 className="text-lg font-semibold text-ink">পেশাগত জীবনী</h3>
            <p className="mt-3 text-sm text-ink-muted">
              বিস্তারিত পরিচিতি ও কর্মপদ্ধতি শীঘ্রই এখানে যুক্ত করা হবে।
            </p>
          </Card>
          <Card className="p-6">
            <h3 className="text-lg font-semibold text-ink">প্রোফাইল ছবি</h3>
            <div className="mt-4 flex aspect-square items-center justify-center rounded-[var(--radius-sm)] border border-dashed border-border-strong bg-surface-muted text-xs text-ink-subtle">
              ছবি শীঘ্রই যুক্ত হবে
            </div>
          </Card>
        </div>
      </Container>
    </section>
  );
}
